import { ipcMain, IpcMainEvent, BrowserWindow, nativeTheme } from 'electron';
import { IpcChannels, AppSettings } from '../../shared/types';
import { container } from '../di/di.container';
import { TYPES } from '../di/di.types';
import { IHistoryStore } from '../database/history-store.interface';
import { windowManager } from '../window-manager';

const historyStore = container.get<IHistoryStore>(TYPES.HistoryStore);

export function registerSettingsIpc() {
  ipcMain.handle(IpcChannels.GetSettings, () => {
    return historyStore.getSettings();
  });

  ipcMain.on(IpcChannels.SaveSettings, (_event: IpcMainEvent, settings: AppSettings) => {
    historyStore.saveSettings(settings);
    
    // Determine the actual theme color to apply
    let themeToApply = settings.theme;
    if (settings.theme === 'system') {
      themeToApply = nativeTheme.shouldUseDarkColors ? 'dark' : 'light';
    }
    
    // Notify all windows
    BrowserWindow.getAllWindows().forEach(win => {
      win.webContents.send(IpcChannels.ThemeChanged, themeToApply);
    });
  });

  ipcMain.on(IpcChannels.OpenSettings, (event: IpcMainEvent) => {
    const senderWindow = BrowserWindow.fromWebContents(event.sender);
    windowManager.open('settings', {
      parent: senderWindow || undefined
    } as any);
  });
}
