import "reflect-metadata";
import { app } from 'electron';
import { windowManager } from './window-manager';
import { registerAllIpcHandlers } from './ipc';
import { container } from './di/di.container';
import { ServerService } from './core/facade/server-service.facade';
import { TYPES } from './di/di.types';
import { registerHandlers } from "./handler";
import { QueueManager } from "./core/facade/queue-manager.facade";


const server = container.get<ServerService>(TYPES.ServerService);
const queueManager = container.get<QueueManager>(TYPES.QueueManager);

server.start();
registerAllIpcHandlers();
registerHandlers();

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
  queueManager.stopAll();
  server.stop();
  windowManager.closeAll();
});

