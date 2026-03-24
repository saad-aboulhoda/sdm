import { BrowserWindow, dialog, app } from 'electron';
import { IWindowManager } from '../types/window.types';

export class SettingsController {
  public static setup(win: BrowserWindow, manager: IWindowManager): void {
    // Example: Intercept close event to minimize instead of closing, 
    // or showing a confirmation dialog if there are unsaved changes.
    win.on('close', (event) => {
      // Accessing a custom property on app for quitting state
      if (!(app as any).isQuitting) {
        event.preventDefault();
        win.hide();
      }
    });

    // Example IPC listener scoped to this window
    win.webContents.on('did-finish-load', () => {
      console.log('Settings window loaded');
    });
  }
}
