import { ipcMain, IpcMainEvent, BrowserWindow } from 'electron';
import { IpcChannels } from '../../shared/ipc-types';

export function registerWindowIpc() {
  ipcMain.on(IpcChannels.WindowMinimize, (event: IpcMainEvent) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    win?.minimize();
  });

  ipcMain.on(IpcChannels.WindowMaximize, (event: IpcMainEvent) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win?.isMaximized()) {
      win.unmaximize();
    } else {
      win?.maximize();
    }
  });

  ipcMain.on(IpcChannels.WindowClose, (event: IpcMainEvent) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    win?.close();
  });
}
