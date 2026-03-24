import { ipcMain, app, shell, clipboard, dialog, nativeTheme, BrowserWindow, IpcMainEvent } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { IpcChannels } from '../../shared/types';
import { getURLMetadata, getAvailablePath } from '../main.utils';

export function registerSystemIpc() {
  
  // -- File System --
  
  ipcMain.handle(IpcChannels.CheckFileExists, (_event, filePath: string) => {
    return fs.existsSync(filePath);
  });

  ipcMain.handle(IpcChannels.GetFileIcon, async (_event, filePath: string) => {
    try {
      if (fs.existsSync(filePath)) {
        const icon = await app.getFileIcon(filePath, { size: 'small' });
        return icon.toDataURL();
      }
      return null;
    } catch (err) {
      console.error('Failed to get file icon:', err);
      return null;
    }
  });

  ipcMain.on(IpcChannels.OpenFileLocation, (_event: IpcMainEvent, filePath: string) => {
    if (fs.existsSync(filePath)) {
      shell.showItemInFolder(filePath);
    } else {
      const dir = path.dirname(filePath);
      if (fs.existsSync(dir)) shell.openPath(dir);
    }
  });

  ipcMain.handle(IpcChannels.GetDefaultDownloadPath, (_event, fileName: string) => {
    return path.join(app.getPath('downloads'), fileName);
  });

  // -- Metadata --

  ipcMain.handle(IpcChannels.GetUrlMetadata, async (_event, url: string) => {
    const metadata = await getURLMetadata(url);
    if (metadata.success && metadata.fileName) {
      const suggestedPath = path.join(app.getPath('downloads'), metadata.fileName);
      metadata.defaultPath = getAvailablePath(suggestedPath);
      if (metadata.defaultPath !== suggestedPath) {
        metadata.fileName = path.basename(metadata.defaultPath);
      }
    }
    return metadata;
  });

  // -- System --

  ipcMain.on(IpcChannels.CopyToClipboard, (_event: IpcMainEvent, text: string) => {
    clipboard.writeText(text);
  });

  ipcMain.handle(IpcChannels.GetSystemTheme, () => {
    return nativeTheme.shouldUseDarkColors ? 'dark' : 'light';
  });

  // Theme Listener
  nativeTheme.on('updated', () => {
    const theme = nativeTheme.shouldUseDarkColors ? 'dark' : 'light';
    BrowserWindow.getAllWindows().forEach(win => {
      win.webContents.send(IpcChannels.ThemeChanged, theme);
    });
  });

  // -- Dialogs --

  ipcMain.handle(IpcChannels.ShowSaveDialog, async (_event, options: Electron.SaveDialogOptions) => {
    return await dialog.showSaveDialog(options);
  });
}
