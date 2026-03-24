import { WindowId, WindowConfig } from '../types/window.types';
import { SettingsController } from '../controllers/SettingsController';
import { MainController } from '../controllers/MainController';

export const WINDOW_CONFIGS: Record<WindowId, WindowConfig> = {
  'main': {
    route: '/',
    options: {
      width: 1400,
      height: 800,
      frame: false,
      titleBarStyle: 'hidden',
    },
    setup: MainController.setup
  },
  'settings': {
    route: '/settings',
    options: {
      width: 600,
      height: 700,
      title: 'Settings',
      modal: true,
    },
    setup: SettingsController.setup
  },
  'download-dialog': {
    route: '/download-dialog',
    options: {
      width: 600,
      height: 480,
      resizable: false,
      frame: false,
      alwaysOnTop: true,
    }
  }
};
