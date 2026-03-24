import { BrowserWindow, BrowserWindowConstructorOptions, nativeTheme, app } from 'electron';
import { WindowId, IWindowManager } from './types/window.types';
import { WINDOW_CONFIGS } from './config/windows.config';
import { getPreloadPath, isDev } from './main.utils';
import path from 'path';


export class WindowManager implements IWindowManager {
  private static instance: WindowManager;
  private windows: Map<WindowId, BrowserWindow> = new Map();

  private constructor() {}

  public static getInstance(): WindowManager {
    if (!WindowManager.instance) {
      WindowManager.instance = new WindowManager();
    }
    return WindowManager.instance;
  }

  /**
   * Secure defaults for all windows
   */
  private getSecureDefaults(): BrowserWindowConstructorOptions {
    return {
      width: 800,
      height: 600,
      show: false, // Prevent flickering
      webPreferences: {
        preload: getPreloadPath(),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: false, 
      },
      backgroundColor: nativeTheme.shouldUseDarkColors ? '#09090b' : '#ffffff',
    };
  }

  /**
   * Open or focus a window by its ID
   */
  public open(id: WindowId, dynamicOptions?: BrowserWindowConstructorOptions & { url?: string }): BrowserWindow {
    const config = WINDOW_CONFIGS[id];
    
    // If window already exists, focus it
    if (this.windows.has(id)) {
      const existingWin = this.windows.get(id)!;
      if (existingWin.isMinimized()) existingWin.restore();
      existingWin.focus();
      return existingWin;
    }

    // Deep merge options (simplified here with Object.assign/spread)
    const options: BrowserWindowConstructorOptions = {
      ...this.getSecureDefaults(),
      ...config.options,
      ...dynamicOptions,
      webPreferences: {
        ...this.getSecureDefaults().webPreferences,
        ...config.options?.webPreferences,
        ...dynamicOptions?.webPreferences,
      },
    };

    const win = new BrowserWindow(options);
    this.windows.set(id, win);

    // Load URL or File
    let route = config.route.startsWith('/') ? config.route : `/${config.route}`;
    
    // Special handling for download-dialog URL parameter if provided in dynamicOptions
    if (id === 'download-dialog' && dynamicOptions?.url) {
      const urlParam = encodeURIComponent(dynamicOptions.url);
      if (route.includes('?')) {
        route = `${route}&url=${urlParam}`;
      } else {
        route = `${route}?url=${urlParam}`;
      }
    }

    if (isDev()) {
      win.loadURL(`http://localhost:3000/#${route}`);
    } else {
      const hash = route.startsWith('/') ? route.substring(1) : route;
      const indexPath = path.join(app.getAppPath(), 'dist/renderer/index.html');
      win.loadFile(indexPath, { hash });
    }

    // Lifecycle: Graceful show
    win.once('ready-to-show', () => {
      win.show();
    });

    // Lifecycle: Cleanup on close
    win.on('closed', () => {
      this.windows.delete(id);
    });

    // Execute setup hook if defined
    if (config.setup) {
      config.setup(win, this);
    }

    return win;
  }

  public getWindow(id: WindowId): BrowserWindow | undefined {
    return this.windows.get(id);
  }

  public closeAll(): void {
    this.windows.forEach((win) => {
      if (!win.isDestroyed()) win.close();
    });
    this.windows.clear();
  }
}

export const windowManager = WindowManager.getInstance();
