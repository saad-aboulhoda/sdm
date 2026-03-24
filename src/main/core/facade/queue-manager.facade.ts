import { DownloadItem } from "../../../shared/types";
import { EventEmitter } from 'events';

export interface QueueManager extends EventEmitter {
  getDownloads(): DownloadItem[];
  addDownload(
    url: string,
    filePath: string,
    category: string,
    size: number,
    startNow: boolean
  ): DownloadItem;
  pauseDownload(id: string): void;
  resumeDownload(id: string): void;
  removeDownload(id: string, deleteFile?: boolean): void;
  stopAll(): void;
}