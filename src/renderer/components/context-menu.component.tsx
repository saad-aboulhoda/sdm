import React from 'react';
import { Play, Pause, Folder, Copy, Info, Trash2 } from 'lucide-react';
import { DownloadItem } from '../renderer.types';

interface ContextMenuProps {
  x: number;
  y: number;
  selectedIds: string[];
  downloads: DownloadItem[];
  handleResume: (id?: string) => void;
  handlePause: (id?: string) => void;
  openInfo: (id: string) => void;
  onDelete: () => void;
  setContextMenu: (menu: null) => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  x,
  y,
  selectedIds,
  downloads,
  handleResume,
  handlePause,
  openInfo,
  onDelete,
  setContextMenu,
}) => {
  const selectedDownloads = downloads.filter(d => selectedIds.includes(d.id));
  if (selectedDownloads.length === 0) return null;

  const firstDownload = selectedDownloads[0];
  const canResume = selectedDownloads.some(d => d.status === 'Paused' || d.status === 'Idle' || d.status === 'Error');
  const canPause = selectedDownloads.some(d => d.status === 'Downloading');

  return (
    <div 
      className="fixed bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 shadow-xl rounded-lg py-1 z-[100] min-w-[180px] animate-in fade-in zoom-in duration-100"
      style={{ top: y, left: x }}
    >
      {canResume && (
        <button onClick={() => { handleResume(); setContextMenu(null); }} className="w-full text-left px-4 py-2 text-sm hover:bg-blue-50 dark:hover:bg-zinc-700 flex items-center gap-2">
          <Play size={14} /> Resume {selectedIds.length > 1 ? 'Selected' : ''}
        </button>
      )}
      {canPause && (
        <button onClick={() => { handlePause(); setContextMenu(null); }} className="w-full text-left px-4 py-2 text-sm hover:bg-blue-50 dark:hover:bg-zinc-700 flex items-center gap-2">
          <Pause size={14} /> Pause {selectedIds.length > 1 ? 'Selected' : ''}
        </button>
      )}
      
      {selectedIds.length === 1 && (
        <>
          <button onClick={() => { window.api.files.openLocation(firstDownload.filePath); setContextMenu(null); }} className="w-full text-left px-4 py-2 text-sm hover:bg-blue-50 dark:hover:bg-zinc-700 flex items-center gap-2">
            <Folder size={14} /> Open Folder
          </button>
          <button onClick={() => { window.api.system.copyToClipboard(firstDownload.url); setContextMenu(null); }} className="w-full text-left px-4 py-2 text-sm hover:bg-blue-50 dark:hover:bg-zinc-700 flex items-center gap-2">
            <Copy size={14} /> Copy URL
          </button>
        </>
      )}

      <div className="h-px bg-gray-100 dark:bg-zinc-700 my-1"></div>
      
      {selectedIds.length === 1 && (
        <button onClick={() => { openInfo(selectedIds[0]); setContextMenu(null); }} className="w-full text-left px-4 py-2 text-sm hover:bg-blue-50 dark:hover:bg-zinc-700 flex items-center gap-2">
          <Info size={14} /> Properties
        </button>
      )}
      
      <button onClick={() => { onDelete(); setContextMenu(null); }} className="w-full text-left px-4 py-2 text-sm hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 flex items-center gap-2 font-medium">
        <Trash2 size={14} /> Delete {selectedIds.length > 1 ? `${selectedIds.length} Items` : ''}
      </button>
    </div>
  );
};
