import React from 'react';
import { Info } from 'lucide-react';
import { DownloadItem } from '../renderer.types';

interface InfoModalProps {
  selectedDownload: DownloadItem;
  fileLimitInput: number;
  setFileLimitInput: (limit: number) => void;
  handleSaveFileLimit: () => void;
  setShowInfoModal: (show: boolean) => void;
  formatSize: (bytes: number) => string;
}

export const InfoModal: React.FC<InfoModalProps> = ({
  selectedDownload,
  fileLimitInput,
  setFileLimitInput,
  handleSaveFileLimit,
  setShowInfoModal,
  formatSize,
}) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="p-6">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Info className="text-blue-600" /> Download Properties
          </h3>
          
          <div className="space-y-4">
            <div className="p-3 bg-gray-50 dark:bg-zinc-800 rounded-lg space-y-2">
              <div className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Speed Limiter</div>
              <div className="flex gap-3 items-center">
                <input
                  type="number"
                  value={fileLimitInput || ''}
                  onChange={(e) => setFileLimitInput(parseInt(e.target.value) || 0)}
                  placeholder="Follow Global"
                  className="flex-1 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-xs text-gray-500">KB/s</span>
                <button 
                  onClick={handleSaveFileLimit}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
                >
                  Apply
                </button>
              </div>
              <p className="text-[10px] text-gray-400">Set to 0 to follow global preferences</p>
            </div>

            <div className="grid grid-cols-3 gap-4 p-3 border-b dark:border-zinc-800">
              <div className="text-xs text-gray-500">File Name</div>
              <div className="col-span-2 text-sm font-medium break-all">{selectedDownload.fileName}</div>
            </div>
            <div className="grid grid-cols-3 gap-4 p-3 border-b dark:border-zinc-800">
              <div className="text-xs text-gray-500">URL</div>
              <div className="col-span-2 text-xs text-blue-600 dark:text-blue-400 break-all">{selectedDownload.url}</div>
            </div>
            <div className="grid grid-cols-3 gap-4 p-3 border-b dark:border-zinc-800">
              <div className="text-xs text-gray-500">Storage Path</div>
              <div className="col-span-2 text-xs text-gray-600 dark:text-zinc-400 break-all">{selectedDownload.filePath}</div>
            </div>
            <div className="grid grid-cols-3 gap-4 p-3">
              <div className="text-xs text-gray-500">Total Size</div>
              <div className="col-span-2 text-sm font-semibold">{formatSize(selectedDownload.size)}</div>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-50 dark:bg-zinc-900/50 px-6 py-4 flex justify-end">
          <button onClick={() => setShowInfoModal(false)} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg shadow-md transition-all">Close</button>
        </div>
      </div>
    </div>
  );
};
