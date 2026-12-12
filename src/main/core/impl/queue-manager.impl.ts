import { EventEmitter } from 'events';
import { QueueManager } from '../facade/queue-manager.facade';
import * as path from 'path';
import { randomUUID } from 'crypto';
import { DownloadEngine } from '../facade/download-engine.facade';
import { DownloadEngineImpl } from './download-engine.impl';
import { IHistoryStore } from '../../database/history-store.interface';
import { getAvailablePath } from '../../main.utils';
import { DownloadItem, DownloadStatus } from '../../../shared/types';
import { inject, injectable } from 'inversify';
import { TYPES } from '../../di/di.types';

@injectable()
export class QueueManagerImpl extends EventEmitter implements QueueManager {
  private downloads: DownloadItem[] = [];
  private activeEngines: Map<string, DownloadEngine> = new Map();
  private maxConcurrent: number = 3;

  constructor(
    @inject(TYPES.HistoryStore) private historyStore: IHistoryStore
  ) {
    super();
    this.loadState();
  }

  private loadState() {
    this.downloads = this.historyStore.getDownloads();
    const settings = this.historyStore.getSettings();
    this.maxConcurrent = settings.maxConcurrent || 3;
    
    // Reset any 'Downloading' or 'Pending' states to 'Paused' or 'Interrupted' on restart
    // or keep them as is if we want to auto-resume (usually safer to pause)
    this.downloads.forEach(d => {
      if (d.status === 'Downloading' || d.status === 'Pending' || d.status === 'Merging') {
        d.status = 'Paused';
      }
    });
    this.historyStore.saveDownloads(this.downloads);
  }

  public getDownloads(): DownloadItem[] {
    return this.downloads;
  }

  public addDownload(url: string, filePath: string, category: string, size: number, startNow: boolean): DownloadItem {
    const finalPath = getAvailablePath(filePath);
    const fileName = path.basename(finalPath);
    const id = randomUUID(); // Date.now() collided when several URLs were added at once
    const settings = this.historyStore.getSettings();

    const item: DownloadItem = {
      id,
      url,
      filePath: finalPath,
      fileName,
      category,
      size,
      downloaded: 0,
      percent: 0,
      speed: 0,
      timeLeft: 0,
      status: startNow ? 'Pending' : 'Paused',
      addedDate: Date.now(),
      threads: settings.threads || 8,
      speedLimit: settings.speedLimit || 0,
      resumable: true // Default assumption
    };

    this.downloads.push(item);
    this.historyStore.saveDownloads(this.downloads);
    this.emit('download-added', item);

    if (startNow) {
      this.processQueue();
    }

    return item;
  }

  public pauseDownload(id: string) {
    const engine = this.activeEngines.get(id);
    if (engine) {
      engine.pause();
      this.activeEngines.delete(id);
    }
    
    const item = this.downloads.find(d => d.id === id);
    if (item) {
      item.status = 'Paused';
      item.speed = 0;
      this.updateItem(id, { status: 'Paused', speed: 0 });
    }
    this.processQueue();
  }

  public resumeDownload(id: string) {
    const item = this.downloads.find(d => d.id === id);
    if (item) {
      if (item.status === 'Completed') return;
      item.status = 'Pending';
      this.updateItem(id, { status: 'Pending' });
      this.processQueue();
    }
  }

  public removeDownload(id: string, deleteFile: boolean = false) {
    this.pauseDownload(id); // Ensure stopped
    
    const item = this.downloads.find(d => d.id === id);
    if (item && deleteFile) {
      try {
        if (require('fs').existsSync(item.filePath)) {
          require('fs').unlinkSync(item.filePath);
        }
      } catch (err) {
        console.error(`Failed to delete file: ${item.filePath}`, err);
      }
    }

    // Remove from list
    this.downloads = this.downloads.filter(d => d.id !== id);
    this.historyStore.saveDownloads(this.downloads);
    this.emit('download-removed', id);
  }

  private processQueue() {
    const activeCount = Array.from(this.activeEngines.values()).length;
    if (activeCount >= this.maxConcurrent) return;

    const nextItem = this.downloads.find(d => d.status === 'Pending');
    if (nextItem) {
      this.startEngine(nextItem);
    }
  }

  private startEngine(item: DownloadItem) {
    if (this.activeEngines.has(item.id)) return;

    const engine = new DownloadEngineImpl(item.id, item.url, item.filePath, item.threads);
    engine.setSpeedLimit(item.speedLimit);
    
    // Restore segments if needed? 
    // DownloadEngine handles logic to verify existing files on disk in start() / downloadSegment()
    // We might need to pass partial info if we persisted segments in DB. 
    // For now assuming existing file check in Engine is sufficient for resume.

    this.activeEngines.set(item.id, engine);
    this.updateItem(item.id, { status: 'Downloading' });

    engine.on('status', (status: DownloadStatus) => {
      const updates: any = { status };
      if (status === 'Completed') {
        updates.percent = 100;
        updates.downloaded = item.size;
        updates.speed = 0;
        updates.timeLeft = 0;
      }
      this.updateItem(item.id, updates);
      
      if (status === 'Completed' || status === 'Error' || status === 'Paused') {
        this.activeEngines.delete(item.id);
        this.processQueue(); // Start next
      }
    });

    engine.on('progress', (data) => {
      this.updateItem(item.id, {
        downloaded: data.downloaded,
        size: data.total,
        percent: data.percent,
        speed: data.speed,
        timeLeft: data.timeLeft,
        status: data.status
      });
      // Emit strictly to IPC, throttle handled in Engine
      this.emit('download-progress', { id: item.id, ...data });
    });

    engine.on('error', (err) => {
       console.error(`Download error for ${item.id}:`, err);
       this.updateItem(item.id, { error: err.message, status: 'Error' });
       this.emit('download-error', { id: item.id, error: err.message });
    });

    engine.on('completed', () => {
        this.emit('download-completed', { id: item.id });
    });

    engine.start();
  }

  private updateItem(id: string, updates: Partial<DownloadItem>) {
    const index = this.downloads.findIndex(d => d.id === id);
    if (index !== -1) {
      this.downloads[index] = { ...this.downloads[index], ...updates };
      // Debounce save? Or save significant status changes only.
      // Saving progress continuously to disk is bad for IO.
      // We save if status changed or completed.
      if (updates.status && updates.status !== 'Downloading') {
          this.historyStore.saveDownloads(this.downloads);
      }
    }
  }

  public stopAll() {
    this.activeEngines.forEach(engine => engine.pause());
    this.activeEngines.clear();
  }
}
