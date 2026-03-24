import React, { useState } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

interface DeleteModalProps {
  count: number;
  onConfirm: (deleteFile: boolean) => void;
  onCancel: () => void;
}

export const DeleteModal: React.FC<DeleteModalProps> = ({ count, onConfirm, onCancel }) => {
  const [deleteFile, setDeleteFile] = useState(false);

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-xl shadow-2xl border border-gray-200 dark:border-zinc-800 overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-zinc-800 flex items-center justify-between bg-gray-50 dark:bg-zinc-900/50">
          <div className="flex items-center gap-2 text-red-600">
            <Trash2 size={20} />
            <h3 className="font-semibold text-lg">Confirm Deletion</h3>
          </div>
          <button 
            onClick={onCancel}
            className="p-1 hover:bg-gray-200 dark:hover:bg-zinc-800 rounded-full transition-colors"
          >
            <X size={20} className="text-gray-400" />
          </button>
        </div>
        
        <div className="p-6">
          <div className="flex gap-4 mb-6">
            <div className="h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="text-red-600 dark:text-red-400" size={24} />
            </div>
            <div>
              <p className="text-gray-700 dark:text-zinc-300 mb-2">
                Are you sure you want to delete {count === 1 ? 'this download' : `these ${count} downloads`}?
              </p>
              <p className="text-sm text-gray-500 dark:text-zinc-500">
                This action will remove the {count === 1 ? 'item' : 'items'} from your download history.
              </p>
            </div>
          </div>

          <label className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-zinc-800/50 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors group">
            <div className="relative flex items-center">
              <input 
                type="checkbox" 
                checked={deleteFile}
                onChange={(e) => setDeleteFile(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
            <span className="text-sm font-medium text-gray-700 dark:text-zinc-300">
              Delete {count === 1 ? 'file' : 'files'} from the system
            </span>
          </label>
        </div>

        <div className="px-6 py-4 bg-gray-50 dark:bg-zinc-900/50 border-t border-gray-100 dark:border-zinc-800 flex justify-end gap-3">
          <button 
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-zinc-800 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={() => onConfirm(deleteFile)}
            className="px-4 py-2 text-sm font-medium bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors shadow-sm"
          >
            Delete {count > 1 ? `(${count})` : ''}
          </button>
        </div>
      </div>
    </div>
  );
};
