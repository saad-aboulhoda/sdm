import { useState, useEffect } from 'react';
import { AppSettings } from '../renderer.types';

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>({ theme: 'system', speedLimit: 0, threads: 8, maxConcurrent: 3 });
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [tempSettings, setTempSettings] = useState<AppSettings>(settings);

  useEffect(() => {
    if (!window.api) return;
    window.api.settings.get().then((s) => {
      setSettings(s);
      setTempSettings(s);
    });
  }, []);

  const openSettings = () => {
    setTempSettings(settings);
    setShowSettingsModal(true);
  };

  const handleSaveSettings = () => {
    setSettings(tempSettings);
    window.api.settings.save(tempSettings);
    setShowSettingsModal(false);
  };

  const updateTempSettings = (newSettings: Partial<AppSettings>) => {
    setTempSettings({ ...tempSettings, ...newSettings });
  };

  return {
    settings,
    setSettings,
    tempSettings,
    setTempSettings,
    showSettingsModal,
    setShowSettingsModal,
    openSettings,
    handleSaveSettings,
    updateTempSettings
  };
}
