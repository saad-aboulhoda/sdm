import { LucideIcon } from 'lucide-react';
import { DownloadItem as BackendDownloadItem, AppSettings as BackendAppSettings, ConfirmDownloadPayload, URLMetadata } from '../../shared/ipc-types';

export interface DownloadItem {
  id: string;
  url: string;
  fileName: string;
  filePath: string;
  status: 'Downloading' | 'Paused' | 'Completed' | 'Error' | 'Idle' | 'Merging';
  size: number;
  downloaded: number;
  percent: number;
  speed: string;
  timeLeft: string;
  category: string;
  speedLimit: number;
  addedDate: number;
  fileExists?: boolean;
  iconData?: string;
}

export type AppSettings = BackendAppSettings;

export interface Category {
  id: string;
  name: string;
  icon: LucideIcon;
}

export interface ElectronAPI {
  downloads: {
    getAll: () => Promise<BackendDownloadItem[]>;
    add: (url: string) => void;
    pause: (id: string) => void;
    resume: (id: string) => void;
    delete: (id: string, deleteFile: boolean) => void;
    setSpeedLimit: (id: string, limit: number) => void;
    onProgress: (callback: (data: any) => void) => () => void;
    onCompleted: (callback: (data: any) => void) => void;
    onError: (callback: (data: any) => void) => void;
    onAdded: (callback: (data: any) => void) => void;
  };
  dialogs: {
    openDownload: (url: string) => void;
    showSave: (options: any) => Promise<any>;
    confirm: (payload: ConfirmDownloadPayload) => void;
  };
  files: {
    exists: (path: string) => Promise<boolean>;
    getIcon: (path: string) => Promise<string | null>;
    openLocation: (path: string) => void;
    getDefaultPath: (fileName: string) => Promise<string>;
    getUrlMetadata: (url: string) => Promise<URLMetadata>;
  };
  settings: {
    get: () => Promise<AppSettings>;
    save: (settings: AppSettings) => void;
    open: () => void;
  };
  system: {
    copyToClipboard: (text: string) => void;
    getTheme: () => Promise<'light' | 'dark'>;
    onThemeChanged: (callback: (theme: string) => void) => void;
  };
  window: {
    minimize: () => void;
    maximize: () => void;
    close: () => void;
  };
}

declare global {
  interface Window {
    api: ElectronAPI;
  }
}
