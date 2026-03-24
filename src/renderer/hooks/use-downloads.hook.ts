import { useState, useEffect } from 'react';
import { DownloadItem } from '../renderer.types';
import { formatSpeed, formatTimeLeft } from '../renderer.utils';

export function useDownloads() {
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const checkIntegrity = async (items: DownloadItem[]) => {
    const updated = await Promise.all(items.map(async (d) => {
      const exists = await window.api.files.exists(d.filePath);
      let iconData = d.iconData;
      if (exists && !iconData && d.status === 'Completed') {
        iconData = await window.api.files.getIcon(d.filePath) || undefined;
      }
      return { ...d, fileExists: exists, iconData };
    }));
    setDownloads(updated);
  };

  useEffect(() => {
    if (!window.api) return;

    window.api.downloads.getAll().then((initialDownloads) => {
      // initialDownloads are BackendDownloadItem (numbers). Map to Frontend DownloadItem.
      const mapped: DownloadItem[] = initialDownloads.map(d => ({
        ...d,
        status: d.status as any, // Cast status if needed
        speed: '0 KB/s',
        timeLeft: d.status === 'Completed' ? 'Done' : 'Paused'
      }));
      setDownloads(mapped);
      checkIntegrity(mapped);
    });

    // Cleanup functions
    const cleanupProgress = window.api.downloads.onProgress((data) => {
      setDownloads((prev) => 
        prev.map((d) => d.id === data.id ? { 
          ...d, 
          downloaded: data.downloaded, 
          size: data.total,
          percent: data.percent,
          status: data.status || 'Downloading',
          speed: formatSpeed(data.speed),
          timeLeft: data.status === 'Merging' ? 'Merging...' : formatTimeLeft(data.timeLeft)
        } : d)
      );
    });

    window.api.downloads.onCompleted(async (data) => {
      let iconData: string | undefined = undefined;
      // We need to find the download in current state (or wait for it?)
      // State access inside callback might be stale if not using functional update or ref.
      // But here we use functional update for setDownloads, so it is safe.
      // But finding 'd' to check filePath needs current state. 
      // We can rely on 'data' if it contains filePath, but it usually only has ID.
      // Let's assume we can fetch icon later or just set status.
      // Ideally we fetch icon:
      // But we can't await inside setDownloads.
      // We'll trigger a side effect or just check existence.
      // Actually, we can get file path from 'data' if we send it, or look it up.
      // For now, let's keep it simple: just update status, and let checkIntegrity (interval) handle icon.
      // OR, we can do what old code did:
      
      setDownloads((prev) => {
        const d = prev.find(dl => dl.id === data.id);
        if (!d) return prev;
        
        // We can't await here. So we can't get icon *inside* this sync reducer.
        // We'll update status first.
        return prev.map((dl) => dl.id === data.id ? { 
          ...dl, 
          status: 'Completed',
          percent: 100,
          speed: '0 KB/s',
          timeLeft: 'Done',
          fileExists: true
        } : dl);
      });
      
      // Separate effect for icon? Old code did `const d = downloads.find...` which used closure 'downloads' (stale!).
      // So old code was probably buggy regarding 'downloads' variable state.
    });

    window.api.downloads.onError((data) => {
      setDownloads((prev) => 
        prev.map((d) => d.id === data.id ? { 
          ...d, 
          status: 'Error'
        } : d)
      );
    });

    window.api.downloads.onAdded((newDownload) => {
      setDownloads((prev) => {
        if (prev.find(d => d.id === newDownload.id)) return prev;
        // Map backend item to frontend
        const mapped: DownloadItem = {
           ...newDownload,
           status: newDownload.status as any,
           speed: '0 KB/s',
           timeLeft: 'Calculating...'
        };
        return [...prev, mapped];
      });
    });

    // Periodically check file integrity
    const interval = setInterval(() => {
      setDownloads(prev => {
        const itemsToCheck = prev.filter(d => d.status === 'Completed');
        if (itemsToCheck.length === 0) return prev;
        checkIntegrity(prev);
        return prev;
      });
    }, 10000);

    return () => {
      clearInterval(interval);
      if (cleanupProgress) cleanupProgress();
    };
  }, []); // Empty dependency array means this runs once. 

  const toggleSelection = (id: string, isMulti: boolean = false, isRange: boolean = false, visibleIds: string[] = []) => {
    if (isRange && selectedIds.length > 0 && visibleIds.length > 0) {
      const lastSelected = selectedIds[selectedIds.length - 1];
      const lastIndex = visibleIds.indexOf(lastSelected);
      const currentIndex = visibleIds.indexOf(id);
      
      if (lastIndex !== -1 && currentIndex !== -1) {
        const start = Math.min(lastIndex, currentIndex);
        const end = Math.max(lastIndex, currentIndex);
        const rangeIds = visibleIds.slice(start, end + 1);
        setSelectedIds(prev => Array.from(new Set([...prev, ...rangeIds])));
        return;
      }
    }

    if (isMulti) {
      setSelectedIds(prev => 
        prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
      );
    } else {
      setSelectedIds([id]);
    }
  };

  const selectAll = (ids: string[]) => {
    setSelectedIds(ids);
  };

  const clearSelection = () => {
    setSelectedIds([]);
  };

  const handlePause = (id?: string) => {
    const ids = id ? [id] : selectedIds;
    ids.forEach(i => window.api.downloads.pause(i));
    setDownloads(prev => prev.map(d => ids.includes(d.id) ? { ...d, status: 'Paused', speed: '0 KB/s' } : d));
  };

  const handleResume = (id?: string) => {
    const ids = id ? [id] : selectedIds;
    ids.forEach(i => window.api.downloads.resume(i));
    setDownloads(prev => prev.map(d => ids.includes(d.id) ? { ...d, status: 'Downloading' } : d));
  };

  const handleDelete = (id: string | string[], deleteFile: boolean) => {
    const ids = Array.isArray(id) ? id : [id];
    ids.forEach(i => window.api.downloads.delete(i, deleteFile));
    setDownloads(prev => prev.filter(d => !ids.includes(d.id)));
    setSelectedIds(prev => prev.filter(i => !ids.includes(i)));
  };

  const setDownloadSpeedLimit = (id: string, limit: number) => {
    window.api.downloads.setSpeedLimit(id, limit);
    setDownloads(prev => prev.map(d => d.id === id ? { ...d, speedLimit: limit } : d));
  };

  return {
    downloads,
    setDownloads,
    selectedIds,
    setSelectedIds,
    toggleSelection,
    selectAll,
    clearSelection,
    handlePause,
    handleResume,
    handleDelete,
    setDownloadSpeedLimit,
    formatSpeed,
    formatTimeLeft
  };
}
