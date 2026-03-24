import React from 'react';
import { Minus, Square, X, LucideIcon } from 'lucide-react';

interface TitleBarProps {
  title: string;
  icon?: LucideIcon;
  showControls?: boolean;
}

export const TitleBar: React.FC<TitleBarProps> = ({ title, icon: Icon, showControls = true }) => {
  
  const handleMinimize = () => window.api.window.minimize();
  const handleMaximize = () => window.api.window.maximize();
  const handleClose = () => window.api.window.close();

  return (
    <div className="title-bar h-10 bg-gray-100 dark:bg-zinc-900 flex items-center justify-between px-3 select-none drag-region border-b border-gray-200 dark:border-zinc-800 shrink-0">
      <div className="flex items-center gap-2">
        {Icon && <Icon size={16} className="text-blue-600 dark:text-blue-400" />}
        <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{title}</span>
      </div>
      
      {showControls && (
        <div className="flex items-center no-drag">
          <button 
            onClick={handleMinimize}
            className="p-2 hover:bg-gray-200 dark:hover:bg-zinc-800 rounded-md transition-colors"
          >
            <Minus size={14} className="text-gray-500" />
          </button>
          <button 
            onClick={handleMaximize}
            className="p-2 hover:bg-gray-200 dark:hover:bg-zinc-800 rounded-md transition-colors"
          >
            <Square size={12} className="text-gray-500" />
          </button>
          <button 
            onClick={handleClose}
            className="p-2 hover:bg-red-500 hover:text-white rounded-md transition-colors group"
          >
            <X size={14} className="text-gray-500 group-hover:text-white" />
          </button>
        </div>
      )}
    </div>
  );
};
