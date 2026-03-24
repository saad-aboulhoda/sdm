import { DownloadItem, AppSettings } from '../../shared/types';

export interface IHistoryStore {
  getDownloads(): DownloadItem[];
  saveDownloads(items: DownloadItem[]): void;
  addDownload(item: DownloadItem): void;
  updateDownload(id: string, updates: Partial<DownloadItem>): void;
  removeDownload(id: string): void;
  getSettings(): AppSettings;
  saveSettings(settings: AppSettings): void;
}
