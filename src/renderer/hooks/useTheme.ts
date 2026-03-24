import { useEffect, useState } from 'react';

export function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');

  const applyTheme = (theme: 'light' | 'dark') => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const updateTheme = async (theme: 'light' | 'dark' | 'system') => {
    if (theme === 'system') {
      const systemTheme = await window.api.system.getTheme();
      applyTheme(systemTheme);
    } else {
      applyTheme(theme as 'light' | 'dark');
    }
  };

  useEffect(() => {
    if (!window.api) return;

    window.api.settings.get().then((s) => {
      setTheme(s.theme);
      updateTheme(s.theme);
    });

    const removeListener = window.api.system.onThemeChanged((themeColor) => {
      window.api.settings.get().then(s => {
        if (s.theme === 'system') {
          applyTheme(themeColor as 'light' | 'dark');
        } else {
          applyTheme(s.theme as 'light' | 'dark');
        }
      });
    });

    // Clean up if needed, though API doesn't return cleanup for onThemeChanged yet.
    // I should probably make it return cleanup, but for now it returns IPC renderer result.
  }, []);

  return { theme, setTheme, updateTheme, applyTheme };
}
