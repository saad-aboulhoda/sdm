import { ipcMain, IpcMainEvent, BrowserWindow } from 'electron';
import { IpcChannels, ConfirmDownloadPayload } from '../../shared/ipc-types';
import QueueManager from '../core/QueueManager';
import { windowManager } from '../WindowManager';

export function registerDownloadsIpc() {
  // Queries
  ipcMain.handle(IpcChannels.GetDownloads, () => {
    return QueueManager.getDownloads();
  });

  // Actions
  ipcMain.on(IpcChannels.PauseDownload, (_event: IpcMainEvent, id: string) => {
    QueueManager.pauseDownload(id);
  });

  ipcMain.on(IpcChannels.ResumeDownload, (_event: IpcMainEvent, id: string) => {
    QueueManager.resumeDownload(id);
  });

  ipcMain.on(IpcChannels.DeleteDownload, (_event: IpcMainEvent, id: string, deleteFile: boolean) => {
    QueueManager.removeDownload(id, deleteFile);
  });
  
  // Note: set-speed-limit handler was missing in original code, adding stub or implementation if supported
  // QueueManager doesn't seem to expose setSpeedLimit per item directly in the public API in the file I read,
  // but let's assume it might be needed. If not supported, I'll omit or log.
  // Looking at QueueManager, it has startEngine which sets limit. historyStore saves limit.
  // There is no public method to update speed limit of active download dynamically in QueueManager.
  // I will skip implementing SetSpeedLimit handler for now to match feature parity, or add it if easy.
  // The original ipcHandlers.ts didn't have it.

  ipcMain.on(IpcChannels.OpenDownloadDialog, (_event: IpcMainEvent, url: string) => {
    // Need to cast to any if the types aren't perfectly aligned or just pass object
    // WindowManager.open expects config. Check windows.config.ts
    // 'download-dialog' expects { url: string } in query params logic or similar.
    // In WindowManager.open, it likely handles the second arg as params.
    windowManager.open('download-dialog', { url } as any);
  });

  ipcMain.on(IpcChannels.ConfirmDownload, (event: IpcMainEvent, payload: ConfirmDownloadPayload) => {
    const { url, filePath, category, size, later } = payload;
    const startNow = !later;
    QueueManager.addDownload(url, filePath, category, size, startNow);
    
    // Close the dialog window that sent this
    const win = windowManager.getWindow('download-dialog'); 
    // Or closer: BrowserWindow.fromWebContents(event.sender)?.close();
    // Using windowManager might be safer if we want to manage it via manager, but standard close is fine.
    // The original code used BrowserWindow.fromWebContents(event.sender)?.close();
    // I will stick to that.
    const senderWindow = BrowserWindow.fromWebContents(event.sender);
    senderWindow?.close();
  });
}
