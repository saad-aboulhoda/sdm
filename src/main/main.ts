import "reflect-metadata";
import { app } from 'electron';
import { windowManager } from './WindowManager';
import { registerAllIpcHandlers } from './ipc';
import QueueManager from './core/QueueManager';
import { registerControllers } from './controllers';
import { container } from './di/container';
import { ServerService } from './core/facade/ServerService';
import { TYPES } from './di/types';


const server = container.get<ServerService>(TYPES.ServerService);

server.start();
registerAllIpcHandlers();
registerControllers();

(app as any).isQuitting = false;

app.whenReady().then(() => {
  windowManager.open('main');

  app.on('activate', () => {
    windowManager.open('main');
  });
});

// App lifecycle management
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    // app.quit(); // Keeping alive for background downloads
  }
});

app.on('before-quit', () => {
  (app as any).isQuitting = true;
  QueueManager.stopAll();
  server.stop();
  windowManager.closeAll();
});

