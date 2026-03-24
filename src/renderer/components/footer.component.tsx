import React from 'react';
import { DownloadItem, AppSettings } from '../renderer.types';

interface FooterProps {
  downloads: DownloadItem[];
  settings: AppSettings;
  formatSpeed: (bytesPerSecond: number) => string;
}

export const Footer: React.FC<FooterProps> = ({ downloads, settings, formatSpeed }) => {
  const activeDownloads = downloads.filter(d => d.status === 'Downloading');
  const totalSpeed = activeDownloads.reduce((acc, d) => {
    const val = parseFloat(d.speed);
    const isMB = d.speed.includes('MB/s');
    return acc + (isNaN(val) ? 0 : (isMB ? val * 1024 * 1024 : val * 1024));
  }, 0);

  return (
    <footer className="bg-gray-50 dark:bg-zinc-900 border-t border-gray-200 dark:border-zinc-800 p-2 text-xs text-gray-500 dark:text-zinc-400 flex justify-between items-center">
      <div className="flex gap-4">
        <span>{activeDownloads.length} files downloading</span>
        <span>{formatSpeed(totalSpeed)} total speed</span>
      </div>
      <div className="flex gap-4">
        <span>Limit: {settings.speedLimit === 0 ? 'Unlimited' : formatSpeed(settings.speedLimit)}</span>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          <span>Connected</span>
        </div>
      </div>
    </footer>
  );
};
