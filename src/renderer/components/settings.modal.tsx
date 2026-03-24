import React from 'react';
import { Settings, Sun, Moon, Monitor, Gauge } from 'lucide-react';
import { AppSettings } from '../renderer.types';

interface SettingsModalProps {
  tempSettings: AppSettings;
  handleTempThemeChange: (theme: 'light' | 'dark' | 'system') => void;
  setTempSettings: (settings: AppSettings) => void;
  handleCancelSettings: () => void;
  handleSaveSettings: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  tempSettings,
  handleTempThemeChange,
  setTempSettings,
  handleCancelSettings,
  handleSaveSettings,
}) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="p-6">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Settings className="text-blue-600" /> Preferences
          </h3>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold mb-3">Theme</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'light', name: 'Light', icon: Sun },
                  { id: 'dark', name: 'Dark', icon: Moon },
                  { id: 'system', name: 'System', icon: Monitor },
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => handleTempThemeChange(t.id as any)}
                    className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-all ${
                      tempSettings.theme === t.id 
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20' 
                        : 'border-transparent bg-gray-50 dark:bg-zinc-800'
                    }`}
                  >
                    <t.icon size={20} />
                    <span className="text-xs">{t.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2 flex items-center gap-2">
                <Gauge size={16} className="text-blue-500" /> Default Speed Limit
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={tempSettings.speedLimit / 1024 || ''}
                  onChange={(e) => setTempSettings({ ...tempSettings, speedLimit: (parseInt(e.target.value) || 0) * 1024 })}
                  placeholder="Unlimited"
                  className="flex-1 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="flex items-center text-sm text-gray-500">KB/s</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Download Threads</label>
              <select 
                value={tempSettings.threads}
                onChange={(e) => setTempSettings({ ...tempSettings, threads: parseInt(e.target.value) })}
                className="w-full bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
              >
                {[1, 2, 4, 8, 16, 32].map(n => <option key={n} value={n}>{n} Threads</option>)}
              </select>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-50 dark:bg-zinc-900/50 px-6 py-4 flex justify-end gap-3">
          <button onClick={handleCancelSettings} className="px-4 py-2 text-sm font-medium">Cancel</button>
          <button onClick={handleSaveSettings} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg shadow-lg active:scale-95 transition-all">Save Changes</button>
        </div>
      </div>
    </div>
  );
};
