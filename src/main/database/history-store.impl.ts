import Store from 'electron-store';
import { DownloadItem, AppSettings } from '../../shared/types';
import { IHistoryStore } from './history-store.interface';
import { injectable } from 'inversify';

interface AppSchema {
  downloads: DownloadItem[];
  settings: AppSettings;
}

@injectable()
export class HistoryStoreImpl implements IHistoryStore {
  private store: Store<AppSchema>;

  constructor() {
    this.store = new Store<AppSchema>({
      defaults: {
        downloads: [],
        settings: {
          theme: 'system',
          speedLimit: 0,
          threads: 8,
          maxConcurrent: 3
        }
      }
    });
  }

  getDownloads(): DownloadItem[] {
    return this.store.get('downloads');
  }

  saveDownloads(items: DownloadItem[]): void {
    this.store.set('downloads', items);
  }

  addDownload(item: DownloadItem): void {
    const downloads = this.getDownloads();
    downloads.push(item);
    this.store.set('downloads', downloads);
  }

  updateDownload(id: string, updates: Partial<DownloadItem>): void {
    const downloads = this.getDownloads();
    const index = downloads.findIndex(d => d.id === id);
    if (index !== -1) {
      downloads[index] = { ...downloads[index], ...updates };
      this.store.set('downloads', downloads);
    }
  }

  removeDownload(id: string): void {
    const downloads = this.getDownloads().filter(d => d.id !== id);
    this.store.set('downloads', downloads);
  }

  getSettings(): AppSettings {
    return this.store.get('settings');
  }

  saveSettings(settings: AppSettings) {
    this.store.set('settings', settings);
  }
}
