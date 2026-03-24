import React from 'react';
import { Download } from 'lucide-react';
import { Category, DownloadItem } from '../renderer.types';

interface SidebarProps {
  categories: Category[];
  activeCategory: string;
  setActiveCategory: (id: string) => void;
  downloads: DownloadItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({ categories, activeCategory, setActiveCategory, downloads }) => {
  const overallProgress = downloads.length > 0 
    ? Math.round(downloads.reduce((acc, d) => acc + d.percent, 0) / downloads.length) 
    : 0;

  return (
    <div className="w-64 bg-white dark:bg-zinc-900 border-r border-gray-200 dark:border-zinc-800 flex flex-col">
      <div className="p-4 border-b border-gray-200 dark:border-zinc-800 flex items-center gap-2">
        <Download className="text-blue-600" size={24} />
        <h1 className="font-bold text-lg tracking-tight">SDM</h1>
      </div>
    
      <nav className="flex-1 p-2 space-y-1">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
              activeCategory === cat.id 
                ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 font-medium' 
                : 'text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800'
            }`}
          >
            <cat.icon size={18} />
            {cat.name}
          </button>
        ))}
      </nav>

      <div className="p-4 bg-gray-50 dark:bg-zinc-900/50 border-t border-gray-200 dark:border-zinc-800">
        <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
          <span>Overall Progress</span>
          <span>{overallProgress}%</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-zinc-800 rounded-full h-1.5 overflow-hidden">
          <div 
            className="bg-blue-600 h-1.5 rounded-full transition-all duration-300" 
            style={{ width: `${overallProgress}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};
