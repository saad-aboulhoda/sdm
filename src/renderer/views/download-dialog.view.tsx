import React, { useState, useEffect } from 'react';
import { Download, Loader2, AlertCircle, Globe, Folder, FileText } from 'lucide-react';
import { useTheme } from '../hooks/use-theme.hook';
import { TitleBar } from '../components/title-bar.component';
import { formatSize } from '../renderer.utils';

export const DownloadDialogView: React.FC = () => {
  const { applyTheme } = useTheme();
  const [url, setUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [filePath, setFilePath] = useState('');
  const [size, setSize] = useState(0);
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const hash = window.location.hash;
      const queryPart = hash.includes('?') ? hash.split('?')[1] : '';
      const params = new URLSearchParams(queryPart);
      const urlParam = params.get('url');
      if (urlParam) {
        setUrl(urlParam);
        fetchMetadata(urlParam);
      } else {
        setError('No URL provided');
        setLoading(false);
      }
    } catch (err) {
      setError('Failed to parse URL parameters');
      setLoading(false);
    }
  }, []);

  const fetchMetadata = async (targetUrl: string) => {
    setLoading(true);
    setError(null);
    try {
      if (!window.api) {
        throw new Error('Electron API not found. Please ensure the app is running correctly.');
      }
      const metadata = await window.api.files.getUrlMetadata(targetUrl);
      if (metadata.success) {
        setFileName(metadata.fileName || 'download');
        setSize(metadata.size || 0);
        setCategory(metadata.category || 'all');
        setFilePath(metadata.defaultPath || metadata.fileName || ''); 
      } else {
        setError(metadata.error || 'Failed to fetch file information');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while testing the link');
    } finally {
      setLoading(false);
    }
  };

  const handleBrowse = async () => {
    try {
      const result = await window.api.dialogs.showSave({
        defaultPath: fileName,
      });
      if (!result.canceled && result.filePath) {
        setFilePath(result.filePath);
        setFileName(result.filePath.split(/[/\\]/).pop() || fileName);
      }
    } catch (err) {
      console.error('Browse error:', err);
    }
  };

  const handleDownload = (later = false) => {
    if (!filePath) {
      alert('Please select a save location');
      return;
    }
    window.api.dialogs.confirm({
      url,
      filePath,
      fileName,
      category,
      size,
      later
    });
  };

  if (loading) {
    return (
      <div className="h-screen bg-white dark:bg-zinc-900 flex flex-col text-gray-800 dark:text-zinc-200 overflow-hidden border border-gray-200 dark:border-zinc-800 rounded-lg shadow-2xl">
        <TitleBar title="New Download" icon={Download} showControls={false} />
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <Loader2 className="animate-spin text-blue-600 mb-4" size={48} />
          <h2 className="text-xl font-bold">Testing Link...</h2>
          <p className="text-sm text-gray-500 mt-2 text-center">Fetching file metadata and checking availability</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen bg-white dark:bg-zinc-900 flex flex-col text-gray-800 dark:text-zinc-200 overflow-hidden border border-gray-200 dark:border-zinc-800 rounded-lg shadow-2xl">
        <TitleBar title="New Download" icon={Download} showControls={false} />
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <AlertCircle className="text-red-500 mb-4" size={48} />
          <h2 className="text-xl font-bold text-red-600">Link Test Failed</h2>
          <p className="text-sm text-gray-500 mt-2 text-center break-all max-w-md">{error}</p>
          <button 
            onClick={() => window.api.window.close()}
            className="mt-6 px-6 py-2 bg-gray-200 dark:bg-zinc-800 rounded-lg font-medium"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-white dark:bg-zinc-900 flex flex-col text-gray-800 dark:text-zinc-200 overflow-hidden border border-gray-200 dark:border-zinc-800 rounded-lg shadow-2xl">
      <TitleBar title="New Download" icon={Download} showControls={false} />

      <div className="p-6 flex-1 space-y-6 overflow-auto">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-3 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-lg">
            <Download size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold">Download File Info</h3>
            <p className="text-sm text-gray-500">Confirm file details before starting</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">URL</label>
            <div className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-zinc-800 rounded border border-gray-100 dark:border-zinc-700">
              <Globe size={14} className="text-gray-400 shrink-0" />
              <div className="text-xs truncate text-blue-600 dark:text-blue-400">{url}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">File Name</label>
              <input 
                type="text" 
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="w-full p-2 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Category</label>
              <select 
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-2 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded text-sm outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">General</option>
                <option value="compressed">Compressed</option>
                <option value="documents">Documents</option>
                <option value="music">Music</option>
                <option value="programs">Programs</option>
                <option value="video">Video</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Save To</label>
            <div className="flex gap-2">
              <div className="flex-1 p-2 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded text-xs truncate flex items-center">
                <Folder size={14} className="mr-2 text-gray-400" />
                {filePath || 'Select a location...'}
              </div>
              <button 
                onClick={handleBrowse}
                className="px-3 py-1 bg-gray-200 dark:bg-zinc-800 hover:bg-gray-300 dark:hover:bg-zinc-700 rounded text-xs font-bold transition-colors"
              >
                Browse
              </button>
            </div>
          </div>

          <div className="flex justify-between items-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-900/30">
            <div className="flex items-center gap-2">
              <FileText size={18} className="text-blue-600 dark:text-blue-400" />
              <span className="text-sm font-medium">Size:</span>
            </div>
            <div className="text-lg font-bold text-blue-700 dark:text-blue-300">{formatSize(size)}</div>
          </div>
        </div>
      </div>

      <div className="p-4 bg-gray-50 dark:bg-zinc-900/50 border-t border-gray-200 dark:border-zinc-800 flex justify-between gap-3">
        <button 
          onClick={() => window.api.window.close()}
          className="px-6 py-2 text-sm font-medium hover:bg-gray-200 dark:hover:bg-zinc-800 rounded-lg transition-colors"
        >
          Cancel
        </button>
        <div className="flex gap-2">
          <button 
            onClick={() => handleDownload(true)}
            className="px-6 py-2 bg-gray-200 dark:bg-zinc-800 hover:bg-gray-300 dark:hover:bg-zinc-700 text-sm font-medium rounded-lg transition-all"
          >
            Download Later
          </button>
          <button 
            onClick={() => handleDownload(false)}
            className="px-8 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg shadow-lg active:scale-95 transition-all"
          >
            Download Now
          </button>
        </div>
      </div>
    </div>
  );
};
