export enum IpcChannels {
  // Downloads
  GetDownloads = 'downloads:get-all',
  AddDownload = 'downloads:add',
  PauseDownload = 'downloads:pause',
  ResumeDownload = 'downloads:resume',
  DeleteDownload = 'downloads:delete',
  SetSpeedLimit = 'downloads:set-speed-limit',
  
  // Download Events
  DownloadProgress = 'downloads:progress',
  DownloadCompleted = 'downloads:completed',
  DownloadError = 'downloads:error',
  DownloadAdded = 'downloads:added',

  // Dialogs & UI
  OpenDownloadDialog = 'dialogs:open-download',
  ShowSaveDialog = 'dialogs:show-save',
  ConfirmDownload = 'dialogs:confirm',

  // System / Files
  CheckFileExists = 'system:check-file-exists',
  GetFileIcon = 'system:get-file-icon',
  OpenFileLocation = 'system:open-file-location',
  GetDefaultDownloadPath = 'system:get-default-download-path',
  GetUrlMetadata = 'system:get-url-metadata',
  CopyToClipboard = 'system:copy-to-clipboard',
  GetSystemTheme = 'system:get-theme',
  ThemeChanged = 'system:theme-changed',

  // Settings
  GetSettings = 'settings:get',
  SaveSettings = 'settings:save',
  OpenSettings = 'settings:open',

  // Window Controls
  WindowMinimize = 'window:minimize',
  WindowMaximize = 'window:maximize',
  WindowClose = 'window:close'
}

export type DownloadStatus = 'Idle' | 'Pending' | 'Downloading' | 'Paused' | 'Merging' | 'Completed' | 'Error';

export interface DownloadItem {
  id: string;
  url: string;
  filePath: string;
  fileName: string;
  category: string;
  size: number;
  downloaded: number;
  percent: number;
  speed: number;
  timeLeft: number;
  status: DownloadStatus;
  addedDate: number;
  threads: number;
  speedLimit: number;
  error?: string;
  resumable: boolean;
}

export interface QueueState {
  activeDownloads: number;
  queuedDownloads: number;
  items: DownloadItem[];
}

export interface AppSettings {
  theme: 'system' | 'light' | 'dark';
  speedLimit: number;
  threads: number;
  maxConcurrent: number;
}

export interface URLMetadata {
  success: boolean;
  url?: string;
  fileName?: string;
  size?: number;
  acceptRanges?: boolean;
  category?: string;
  error?: string;
  defaultPath?: string;
}

export interface ConfirmDownloadPayload {
  url: string;
  filePath: string;
  fileName: string;
  category: string;
  size: number;
  later: boolean;
}

export interface DownloadProgressPayload {
  id: string;
  downloaded: number;
  total: number;
  percent: number;
  speed: number;
  timeLeft: number;
  status: DownloadStatus;
}

export interface DownloadSegment {
  start: number;
  end: number;
  downloaded: number;
  completed: boolean;
}

export interface ProgressData {
  downloaded: number;
  total: number;
  percent: number;
  speed: number;
  timeLeft: number;
  status: DownloadStatus;
}
