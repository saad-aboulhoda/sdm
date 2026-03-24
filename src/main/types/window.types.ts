import { BrowserWindow, BrowserWindowConstructorOptions } from 'electron';

export type WindowId = 'main' | 'settings' | 'download-dialog';

export interface IWindowManager {
  open(id: WindowId, dynamicOptions?: BrowserWindowConstructorOptions): BrowserWindow;
  getWindow(id: WindowId): BrowserWindow | undefined;
  closeAll(): void;
}

export interface WindowConfig {
  route: string;
  options: BrowserWindowConstructorOptions;
  setup?: (win: BrowserWindow, manager: IWindowManager) => void;
}
