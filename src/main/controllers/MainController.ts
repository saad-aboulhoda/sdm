import { BrowserWindow, Tray, Menu, app } from 'electron';
import { IWindowManager } from '../types/window.types';
import path from 'path';

export class MainController {
  private static tray: Tray | null = null;
  private static readonly iconPath = path.join(__dirname, '../../../assets/icon.png');

  public static setup(win: BrowserWindow, manager: IWindowManager): void {
    // Prevent closing the app when window is closed (keep running in background)
    win.on('close', (event) => {
      if (!(app as any).isQuitting) {
        event.preventDefault();
        win.hide();
      }
    });

    MainController.createTray(manager); 
  }

  private static createTray(manager: IWindowManager): void {
    if (MainController.tray) return;

    MainController.tray = new Tray(MainController.iconPath);

    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Open SDM',
        click: () => manager.open('main'),
      },
      { type: 'separator' },
      {
        label: 'Quit',
        click: () => {
          (app as any).isQuitting = true;
          app.quit();
        },
      },
    ]);

    MainController.tray.setToolTip('SDM (Segmented Download Manager)');
    MainController.tray.setContextMenu(contextMenu);

    MainController.tray.on('double-click', () => {
      manager.open('main');
    });
  }
}