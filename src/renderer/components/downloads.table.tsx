import React from 'react';
import { FileText, Download, AlertCircle } from 'lucide-react';
import { DownloadItem } from '../renderer.types';

interface DownloadsTableProps {
  downloads: DownloadItem[];
  selectedIds: string[];
  toggleSelection: (id: string, isMulti: boolean, isRange: boolean, visibleIds: string[]) => void;
  selectAll: (ids: string[]) => void;
  clearSelection: () => void;
  handleContextMenu: (e: React.MouseEvent, id: string) => void;
  formatSize: (bytes: number) => string;
  formatDate: (timestamp: number) => string;
}

export const DownloadsTable: React.FC<DownloadsTableProps> = ({
  downloads,
  selectedIds,
  toggleSelection,
  selectAll,
  clearSelection,
  handleContextMenu,
  formatSize,
  formatDate,
}) => {
  const visibleIds = downloads.map(d => d.id);
  const allSelected = visibleIds.length > 0 && visibleIds.every(id => selectedIds.includes(id));
  const someSelected = visibleIds.some(id => selectedIds.includes(id));

  const handleSelectAll = () => {
    if (allSelected) {
      clearSelection();
    } else {
      selectAll(visibleIds);
    }
  };

  const handleRowClick = (e: React.MouseEvent, id: string) => {
    // If clicking directly on a checkbox, it's handled by its own onChange
    if ((e.target as HTMLElement).tagName === 'INPUT') return;
    
    toggleSelection(id, e.ctrlKey || e.metaKey, e.shiftKey, visibleIds);
  };

  return (
    <main className="flex-1 overflow-auto bg-white dark:bg-zinc-950 select-none">
      <table className="w-full text-left border-collapse min-w-[800px]">
        <thead className="sticky top-0 bg-gray-50 dark:bg-zinc-900 border-b border-gray-200 dark:border-zinc-800 text-xs font-semibold text-gray-500 dark:text-zinc-400 uppercase tracking-wider z-10">
          <tr>
            <th className="px-4 py-3 w-10">
              <input 
                type="checkbox" 
                checked={allSelected}
                ref={el => el && (el.indeterminate = someSelected && !allSelected)}
                onChange={handleSelectAll}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800"
              />
            </th>
            <th className="px-4 py-3">File Name</th>
            <th className="px-4 py-3 w-24">Size</th>
            <th className="px-4 py-3 w-32">Status</th>
            <th className="px-4 py-3 w-40">Added Date</th>
            <th className="px-4 py-3 w-28">Speed</th>
            <th className="px-4 py-3 w-28">Time Left</th>
            <th className="px-4 py-3 min-w-[120px]">Progress</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
          {downloads.length === 0 ? (
            <tr>
              <td className="px-4 py-3" colSpan={8}>
                <div className="flex flex-col items-center justify-center py-20 text-gray-400 dark:text-zinc-600">
                  <Download size={48} className="mb-4 opacity-10" />
                  <p className="text-sm font-medium">No downloads in this category</p>
                </div>
              </td>
            </tr>
          ) : downloads.map((d) => {
            const isSelected = selectedIds.includes(d.id);
            const isMissing = d.status === 'Completed' && d.fileExists === false;

            return (
              <tr 
                key={d.id} 
                onClick={(e) => handleRowClick(e, d.id)}
                onContextMenu={(e) => handleContextMenu(e, d.id)}
                className={`transition-colors cursor-default group text-sm ${
                  isSelected ? 'bg-blue-50 dark:bg-blue-900/20' : 'hover:bg-gray-50 dark:hover:bg-zinc-900'
                } ${isMissing ? 'opacity-60' : ''}`}
              >
                <td className="px-4 py-3">
                  <input 
                    type="checkbox" 
                    checked={isSelected}
                    onChange={() => toggleSelection(d.id, true, false, visibleIds)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800"
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                      {d.iconData ? (
                        <img src={d.iconData} alt="" className="w-4 h-4 object-contain" />
                      ) : (
                        <FileText size={18} className="text-gray-400 dark:text-zinc-500" />
                      )}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-medium truncate max-w-[300px] text-gray-900 dark:text-zinc-100">
                        {d.fileName}
                      </span>
                      {isMissing && (
                        <span className="text-[10px] text-red-500 flex items-center gap-1 mt-0.5">
                          <AlertCircle size={10} /> File moved or deleted
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-500 dark:text-zinc-400 tabular-nums">{formatSize(d.size)}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                    d.status === 'Downloading' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300' : 
                    d.status === 'Merging' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300' :
                    d.status === 'Completed' ? (isMissing ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300' : 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300') :
                    d.status === 'Paused' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300' :
                    d.status === 'Error' ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300' :
                    'bg-gray-100 text-gray-800 dark:bg-zinc-800 dark:text-zinc-300'
                  }`}>
                    {isMissing ? 'Missing' : d.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500 dark:text-zinc-400 whitespace-nowrap text-xs tabular-nums">{formatDate(d.addedDate)}</td>
                <td className="px-4 py-3 text-gray-500 dark:text-zinc-400 tabular-nums">{d.speed}</td>
                <td className="px-4 py-3 text-gray-500 dark:text-zinc-400 tabular-nums">{d.timeLeft}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 min-w-[80px] bg-gray-200 dark:bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                      <div 
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          d.status === 'Completed' ? 'bg-green-500' : 
                          d.status === 'Error' ? 'bg-red-500' :
                          d.status === 'Paused' ? 'bg-yellow-500' : 
                          'bg-blue-600'
                        }`}
                        style={{ width: `${Math.round(d.percent)}%` }}
                      ></div>
                    </div>
                    <span className="text-[10px] font-medium text-gray-500 dark:text-zinc-400 w-8 tabular-nums">
                      {Math.round(d.percent)}%
                    </span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </main>
  );
};
