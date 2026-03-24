import { registerDownloadsIpc } from './downloads.ipc';
import { registerSystemIpc } from './system.ipc';
import { registerSettingsIpc } from './settings.ipc';
import { registerWindowIpc } from './window.ipc';

export function registerAllIpcHandlers() {
  registerDownloadsIpc();
  registerSystemIpc();
  registerSettingsIpc();
  registerWindowIpc();
}
