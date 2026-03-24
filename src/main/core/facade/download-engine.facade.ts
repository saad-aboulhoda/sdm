import { EventEmitter } from 'events';
import { DownloadSegment, DownloadStatus, ProgressData } from '../../../shared/types';

export interface DownloadEngine extends EventEmitter {
  id: string;
  url: string;
  filePath: string;
  threadCount: number;
  segments: DownloadSegment[];
  totalSize: number;
  status: DownloadStatus;

  setSpeedLimit(limit: number): void;
  start(): Promise<void>;
  pause(): void;
  resume(): void;
  getProgress(): ProgressData;
}
