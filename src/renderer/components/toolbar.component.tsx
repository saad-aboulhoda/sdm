import React from 'react';
import { Plus, Play, Pause, Trash2, Info, Globe, Settings } from 'lucide-react';
import { DownloadItem } from '../renderer.types';

interface ToolbarProps {
  setShowAddModal: (show: boolean) => void;
  selectedIds: string[];
  downloads: DownloadItem[];
  handleResume: (id?: string) => void;
  handlePause: (id?: string) => void;
  onDelete: () => void;
  openInfo: (id: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  openSettings: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  setShowAddModal,
  selectedIds,
  downloads,
  handleResume,
  handlePause,
  onDelete,
  openInfo,
  searchQuery,
  setSearchQuery,
  openSettings,
}) => {
  const selectedDownloads = downloads.filter(d => selectedIds.includes(d.id));
  
  const isResumeDisabled = selectedIds.length === 0 || !selectedDownloads.some(d => d.status === 'Paused' || d.status === 'Idle' || d.status === 'Error');
  const isPauseDisabled = selectedIds.length === 0 || !selectedDownloads.some(d => d.status === 'Downloading');

  return (
    <header className="bg-white dark:bg-zinc-900 border-b border-gray-200 dark:border-zinc-800 p-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-md text-sm font-medium transition-colors shadow-sm"
        >
          <Plus size={18} />
          Add URL
        </button>
        <div className="h-6 w-px bg-gray-200 dark:bg-zinc-800 mx-2"></div>
        <div className="flex items-center gap-1">
          <button 
            disabled={isResumeDisabled}
            onClick={() => handleResume()}
            className={`p-1.5 rounded text-gray-600 dark:text-zinc-400 ${isResumeDisabled ? 'opacity-30' : 'hover:bg-gray-100 dark:hover:bg-zinc-800'}`} 
            title="Resume selected"
          >
            <Play size={18} />
          </button>
          <button 
            disabled={isPauseDisabled}
            onClick={() => handlePause()}
            className={`p-1.5 rounded text-gray-600 dark:text-zinc-400 ${isPauseDisabled ? 'opacity-30' : 'hover:bg-gray-100 dark:hover:bg-zinc-800'}`} 
            title="Pause selected"
          >
            <Pause size={18} />
          </button>
          <button 
            disabled={selectedIds.length === 0}
            onClick={onDelete}
            className={`p-1.5 rounded text-gray-600 dark:text-zinc-400 ${selectedIds.length === 0 ? 'opacity-30' : 'hover:bg-gray-100 dark:hover:bg-zinc-800'}`} 
            title="Delete selected"
          >
            <Trash2 size={18} />
          </button>
          <button 
            disabled={selectedIds.length !== 1}
            onClick={() => selectedIds.length === 1 && openInfo(selectedIds[0])}
            className={`p-1.5 rounded text-gray-600 dark:text-zinc-400 ${selectedIds.length !== 1 ? 'opacity-30' : 'hover:bg-gray-100 dark:hover:bg-zinc-800'}`} 
            title="Info"
          >
            <Info size={18} />
          </button>
        </div>
        {selectedIds.length > 0 && (
          <span className="ml-2 text-xs font-medium text-gray-400 dark:text-zinc-500">
            {selectedIds.length} item{selectedIds.length > 1 ? 's' : ''} selected
          </span>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search downloads..."
            className="pl-8 pr-4 py-1.5 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-md text-sm outline-none focus:ring-2 focus:ring-blue-500 w-64"
          />
          <Globe size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
        </div>
        
        <button 
          onClick={openSettings}
          className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full text-gray-600 dark:text-zinc-400"
        >
          <Settings size={20} />
        </button>
      </div>
    </header>
  );
};
