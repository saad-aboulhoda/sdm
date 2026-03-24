import path from "path";
import QueueManager from "../core/QueueManager";
import { Notification } from "electron";
import { windowManager } from "../WindowManager";
import { IpcChannels } from "../../shared/ipc-types";

export class QueueController {
  public static setup() {
    QueueManager.on("download-completed", ({ id }) => {
      const downloads = QueueManager.getDownloads();
      const item = downloads.find((d) => d.id === id);

      if (item) {
        new Notification({
          title: "Download Completed",
          body: `Finished downloading ${item.fileName}`,
          icon: path.join(__dirname, "../../assets/icon.png"),
        }).show();
      }
    });

    QueueManager.on("download-progress", (data: any) => {
      windowManager
        .getWindow("main")
        ?.webContents.send(IpcChannels.DownloadProgress, data);
    });

    QueueManager.on("download-completed", (data: any) => {
      windowManager
        .getWindow("main")
        ?.webContents.send(IpcChannels.DownloadCompleted, data);
    });

    QueueManager.on("download-error", (data: any) => {
      windowManager
        .getWindow("main")
        ?.webContents.send(IpcChannels.DownloadError, data);
    });

    QueueManager.on("download-added", (data: any) => {
      windowManager
        .getWindow("main")
        ?.webContents.send(IpcChannels.DownloadAdded, data);
    });
  }
}
