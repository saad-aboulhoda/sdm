export type DownloadStatus = 'Idle' | 'Pending' | 'Downloading' | 'Paused' | 'Merging' | 'Completed' | 'Error';

export interface DownloadItem {
  id: string;
  url: string;
  filePath: string;
  fileName: string;
  category: string; // 'compressed', 'documents', 'music', 'programs', 'video'
  size: number;
  downloaded: number;
  percent: number;
  speed: number;
  timeLeft: number;
  status: DownloadStatus;
  addedDate: number;
  threads: number;
  speedLimit: number; // Bytes per second, 0 = unlimited
  error?: string;
  resumable: boolean;
}

export interface QueueState {
  activeDownloads: number;
  queuedDownloads: number;
  items: DownloadItem[];
}
