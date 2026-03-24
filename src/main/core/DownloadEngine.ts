import { EventEmitter } from 'events';
import axios, { AxiosResponse } from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { DownloadStatus } from './StateMachine';

export interface DownloadSegment {
  start: number;
  end: number;
  downloaded: number;
  completed: boolean;
}

interface ProgressData {
  downloaded: number;
  total: number;
  percent: number;
  speed: number;
  timeLeft: number;
  status: DownloadStatus;
}

// TokenBucket for bandwidth throttling
class TokenBucket {
  private tokens: number;
  private lastCheck: number;

  constructor(private limit: number) {
    this.tokens = limit;
    this.lastCheck = Date.now();
  }

  setLimit(limit: number) {
    this.limit = limit;
    this.tokens = limit;
  }

  async consume(bytes: number): Promise<void> {
    if (this.limit <= 0) return;
    const now = Date.now();
    const timePassed = (now - this.lastCheck) / 1000;
    this.tokens = Math.min(this.limit, this.tokens + timePassed * this.limit);
    this.lastCheck = now;
    
    this.tokens -= bytes;
    if (this.tokens < 0) {
      const waitTime = (-this.tokens / this.limit) * 1000;
      await new Promise(resolve => setTimeout(resolve, waitTime));
      this.lastCheck = Date.now();
      this.tokens = 0;
    }
  }
}

export class DownloadEngine extends EventEmitter {
  public id: string;
  public url: string;
  public filePath: string;
  public threadCount: number;
  public segments: DownloadSegment[] = [];
  public totalSize: number = 0;
  public status: DownloadStatus = 'Idle';
  
  private tempDir: string;
  private speedLimit: number = 0;
  private limiter: TokenBucket;
  private abortControllers: AbortController[] = [];
  
  // Progress tracking
  private startTime: number = 0;
  private startDownloaded: number = 0;
  private lastEmitTime: number = 0;

  constructor(id: string, url: string, filePath: string, threadCount: number = 8) {
    super();
    this.id = id;
    this.url = url;
    this.filePath = filePath;
    this.threadCount = threadCount;
    this.limiter = new TokenBucket(0);
    
    // Ensure temp directory exists
    this.tempDir = path.join(os.tmpdir(), 'sdm-downloads', id);
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir, { recursive: true });
    }
  }

  setSpeedLimit(limit: number) {
    this.speedLimit = limit;
    this.limiter.setLimit(limit);
  }

  async start(): Promise<void> {
    if (this.status === 'Downloading') return;
    
    try {
      this.status = 'Pending';
      this.emit('status', this.status);

      // 1. Get Metadata / Head request
      if (this.totalSize === 0) {
        const head = await axios.head(this.url);
        this.totalSize = parseInt(head.headers['content-length'] || '0');
        const acceptRanges = head.headers['accept-ranges'] === 'bytes';
        
        if (!acceptRanges && this.totalSize > 0) {
          this.threadCount = 1; // Fallback to single thread
        }
      }

      this.startTime = Date.now();
      this.startDownloaded = this.segments.reduce((acc, s) => acc + s.downloaded, 0);

      // 2. Initialize Segments if needed
      if (this.segments.length === 0) {
        if (this.threadCount > 1 && this.totalSize > 0) {
          const partSize = Math.floor(this.totalSize / this.threadCount);
          for (let i = 0; i < this.threadCount; i++) {
            const start = i * partSize;
            const end = i === this.threadCount - 1 ? this.totalSize - 1 : (i + 1) * partSize - 1;
            this.segments.push({ start, end, downloaded: 0, completed: false });
          }
        } else {
          // Single segment
          this.segments.push({ start: 0, end: this.totalSize - 1, downloaded: 0, completed: false });
        }
      }

      // 3. Start Downloads
      this.status = 'Downloading';
      this.emit('status', this.status);

      const promises = this.segments.map((seg, index) => {
        if (seg.completed) return Promise.resolve();
        return this.downloadSegment(index);
      });

      await Promise.all(promises);

      // Final progress update before merging
      this.emit('progress', this.getProgress());

      // 4. Merge if needed
      if (this.status === 'Downloading') { // If not paused/cancelled
        await this.mergeFiles();
      }

    } catch (error) {
      if (this.status !== 'Paused') {
        this.status = 'Error';
        this.emit('error', error);
        this.emit('status', this.status);
      }
    }
  }

  private async downloadSegment(index: number): Promise<void> {
    const segment = this.segments[index];
    const segmentPath = path.join(this.tempDir, `part_${index}`);
    
    // Resume support
    let currentPos = segment.start + segment.downloaded;
    if (fs.existsSync(segmentPath)) {
        const stat = fs.statSync(segmentPath);
        // Verify if on-disk matches state, adjust if needed
        if (stat.size !== segment.downloaded) {
             segment.downloaded = stat.size;
             currentPos = segment.start + segment.downloaded;
        }
    }

    if (segment.downloaded >= (segment.end - segment.start + 1)) {
      segment.completed = true;
      return;
    }

    const controller = new AbortController();
    this.abortControllers.push(controller);

    try {
      const headers: any = {};
      if (this.totalSize > 0) {
        headers['Range'] = `bytes=${currentPos}-${segment.end}`;
      }

      const response: AxiosResponse = await axios.get(this.url, {
        headers,
        responseType: 'stream',
        signal: controller.signal
      });

      const writer = fs.createWriteStream(segmentPath, { flags: 'a' });

      await new Promise<void>((resolve, reject) => {
        response.data.on('data', async (chunk: Buffer) => {
          if (this.status !== 'Downloading') {
             // Pause/Stop detected
             controller.abort();
             return; 
          }

          // Bandwidth Throttling
          if (this.speedLimit > 0) {
             await this.limiter.consume(chunk.length);
          }

          writer.write(chunk);
          segment.downloaded += chunk.length;
          this.emitProgressThrottled();
        });

        response.data.on('end', () => {
          segment.completed = true;
          writer.end();
          resolve();
        });
        
        response.data.on('error', (err: any) => reject(err));
        writer.on('error', (err: any) => reject(err));
      });

    } catch (err: any) {
       if (err.name === 'Canceled' || axios.isCancel(err)) {
         // Expected on pause
       } else {
         throw err;
       }
    } finally {
       // Cleanup controller
       this.abortControllers = this.abortControllers.filter(c => c !== controller);
    }
  }

  private async mergeFiles(): Promise<void> {
    this.status = 'Merging';
    this.emit('status', this.status);

    const writer = fs.createWriteStream(this.filePath);

    for (let i = 0; i < this.segments.length; i++) {
        const segmentPath = path.join(this.tempDir, `part_${i}`);
        if (!fs.existsSync(segmentPath)) continue;

        await new Promise<void>((resolve, reject) => {
            const reader = fs.createReadStream(segmentPath);
            reader.pipe(writer, { end: false });
            reader.on('end', () => {
                // fs.unlinkSync(segmentPath); // Keep until full success? No, delete to save space
                resolve();
            });
            reader.on('error', reject);
        });
        fs.unlinkSync(segmentPath);
    }

    writer.end();
    
    // Cleanup temp dir
    try { fs.rmdirSync(this.tempDir); } catch(e) {}

    this.status = 'Completed';
    this.emit('completed');
    this.emit('status', this.status);
  }

  pause() {
    this.status = 'Paused';
    this.abortControllers.forEach(c => c.abort());
    this.abortControllers = [];
    this.emit('status', this.status);
  }

  resume() {
      // Handled by calling start() again, which checks status
      this.start();
  }

  private emitProgressThrottled() {
    const now = Date.now();
    if (now - this.lastEmitTime >= 250) { // Max 4 times per second
      this.lastEmitTime = now;
      this.emit('progress', this.getProgress());
    }
  }

  getProgress(): ProgressData {
    const downloaded = this.segments.reduce((acc, s) => acc + s.downloaded, 0);
    const duration = (Date.now() - this.startTime) / 1000;
    const speed = duration > 0 ? (downloaded - this.startDownloaded) / duration : 0;
    
    const percent = this.totalSize > 0 ? Number(((downloaded / this.totalSize) * 100).toFixed(2)) : 0;
    const timeLeft = speed > 0 ? (this.totalSize - downloaded) / speed : 0;

    return {
      downloaded,
      total: this.totalSize,
      percent,
      speed,
      timeLeft,
      status: this.status
    };
  }
}
