import path from "path";
import { Notification } from "electron";
import { windowManager } from "../window-manager";
import { IpcChannels } from "../../shared/types";
import { inject, injectable } from "inversify";
import { TYPES } from "../di/di.types";
import { QueueManager } from "../core/facade/queue-manager.facade";

@injectable()
export class QueueManagerHandler {
  constructor(@inject(TYPES.QueueManager) private queueManager: QueueManager) {}

  public handle() {
    this.queueManager.on("download-completed", ({ id }) => {
      const downloads = this.queueManager.getDownloads();
      const item = downloads.find((d) => d.id === id);

      if (item) {
        new Notification({
          title: "Download Completed",
          body: `Finished downloading ${item.fileName}`,
          icon: path.join(__dirname, "../../assets/icon.png"),
        }).show();
      }
    });

    this.queueManager.on("download-progress", (data: any) => {
      windowManager
        .getWindow("main")
        ?.webContents.send(IpcChannels.DownloadProgress, data);
    });

    this.queueManager.on("download-completed", (data: any) => {
      windowManager
        .getWindow("main")
        ?.webContents.send(IpcChannels.DownloadCompleted, data);
    });

    this.queueManager.on("download-error", (data: any) => {
      windowManager
        .getWindow("main")
        ?.webContents.send(IpcChannels.DownloadError, data);
    });

    this.queueManager.on("download-added", (data: any) => {
      windowManager
        .getWindow("main")
        ?.webContents.send(IpcChannels.DownloadAdded, data);
    });
  }
}
