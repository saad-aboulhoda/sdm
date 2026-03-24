import React from 'react';
import { Globe } from 'lucide-react';

interface AddURLModalProps {
  urlInput: string;
  setUrlInput: (url: string) => void;
  setShowAddModal: (show: boolean) => void;
  handleAddDownload: () => void;
}

export const AddURLModal: React.FC<AddURLModalProps> = ({
  urlInput,
  setUrlInput,
  setShowAddModal,
  handleAddDownload,
}) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-lg">
              <Globe size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold">Add New Download</h3>
              <p className="text-sm text-gray-500 dark:text-zinc-400">Enter the URL of the file you want to download</p>
            </div>
          </div>
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com/file.zip"
            className="w-full px-4 py-2 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
          />
        </div>
        <div className="bg-gray-50 dark:bg-zinc-900/50 px-6 py-4 flex justify-end gap-3">
          <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-sm font-medium">Cancel</button>
          <button onClick={handleAddDownload} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg shadow-md active:scale-95 transition-all">Download Now</button>
        </div>
      </div>
    </div>
  );
};
