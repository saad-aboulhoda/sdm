import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron';
import { IpcChannels, DownloadItem, AppSettings, ConfirmDownloadPayload, URLMetadata } from '../shared/ipc-types';

const api = {
  downloads: {
    getAll: () => ipcRenderer.invoke(IpcChannels.GetDownloads),
    add: (url: string) => ipcRenderer.send(IpcChannels.OpenDownloadDialog, url),
    pause: (id: string) => ipcRenderer.send(IpcChannels.PauseDownload, id),
    resume: (id: string) => ipcRenderer.send(IpcChannels.ResumeDownload, id),
    delete: (id: string, deleteFile: boolean) => ipcRenderer.send(IpcChannels.DeleteDownload, id, deleteFile),
    setSpeedLimit: (id: string, limit: number) => ipcRenderer.send(IpcChannels.SetSpeedLimit, { id, limit }),
    onProgress: (callback: (data: any) => void) => {
        const subscription = (_event: IpcRendererEvent, data: any) => callback(data);
        ipcRenderer.on(IpcChannels.DownloadProgress, subscription);
        return () => ipcRenderer.removeListener(IpcChannels.DownloadProgress, subscription);
    },
    onCompleted: (callback: (data: any) => void) => ipcRenderer.on(IpcChannels.DownloadCompleted, (_e, data) => callback(data)),
    onError: (callback: (data: any) => void) => ipcRenderer.on(IpcChannels.DownloadError, (_e, data) => callback(data)),
    onAdded: (callback: (data: any) => void) => ipcRenderer.on(IpcChannels.DownloadAdded, (_e, data) => callback(data)),
  },
  dialogs: {
    openDownload: (url: string) => ipcRenderer.send(IpcChannels.OpenDownloadDialog, url),
    showSave: (options: any) => ipcRenderer.invoke(IpcChannels.ShowSaveDialog, options),
    confirm: (payload: ConfirmDownloadPayload) => ipcRenderer.send(IpcChannels.ConfirmDownload, payload),
  },
  files: {
    exists: (path: string) => ipcRenderer.invoke(IpcChannels.CheckFileExists, path),
    getIcon: (path: string) => ipcRenderer.invoke(IpcChannels.GetFileIcon, path),
    openLocation: (path: string) => ipcRenderer.send(IpcChannels.OpenFileLocation, path),
    getDefaultPath: (fileName: string) => ipcRenderer.invoke(IpcChannels.GetDefaultDownloadPath, fileName),
    getUrlMetadata: (url: string) => ipcRenderer.invoke(IpcChannels.GetUrlMetadata, url),
  },
  settings: {
    get: () => ipcRenderer.invoke(IpcChannels.GetSettings),
    save: (settings: AppSettings) => ipcRenderer.send(IpcChannels.SaveSettings, settings),
    open: () => ipcRenderer.send(IpcChannels.OpenSettings),
  },
  system: {
    copyToClipboard: (text: string) => ipcRenderer.send(IpcChannels.CopyToClipboard, text),
    getTheme: () => ipcRenderer.invoke(IpcChannels.GetSystemTheme),
    onThemeChanged: (callback: (theme: string) => void) => ipcRenderer.on(IpcChannels.ThemeChanged, (_e, theme) => callback(theme)),
  },
  window: {
    minimize: () => ipcRenderer.send(IpcChannels.WindowMinimize),
    maximize: () => ipcRenderer.send(IpcChannels.WindowMaximize),
    close: () => ipcRenderer.send(IpcChannels.WindowClose),
  }
};

contextBridge.exposeInMainWorld('api', api);

export type ElectronAPI = typeof api;
