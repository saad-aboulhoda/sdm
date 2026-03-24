import Store from 'electron-store';
import { DownloadItem } from '../core/StateMachine';

interface AppSchema {
  downloads: DownloadItem[];
  settings: {
    theme: 'system' | 'light' | 'dark';
    speedLimit: number;
    threads: number;
    maxConcurrent: number;
  };
}

class HistoryStore {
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
    // We only save the necessary state, not the transient progress if we want to be lightweight,
    // but saving full state allows resuming exactly where we left off.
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

  getSettings() {
    return this.store.get('settings');
  }

  saveSettings(settings: AppSchema['settings']) {
    this.store.set('settings', settings);
  }
}

export default new HistoryStore();
