import React, { useState, useEffect } from 'react';
import { List, Folder, FileText, Music, Settings, Film, Download } from 'lucide-react';
import { useDownloads } from '../hooks/use-downloads.hook';
import { useSettings } from '../hooks/use-settings.hook';
import { useTheme } from '../hooks/use-theme.hook';
import { Category } from '../renderer.types';
import { formatSize, formatDate, formatSpeed } from '../renderer.utils';
import { TitleBar } from '../components/title-bar.component';
import { Sidebar } from '../components/sidebar.component';
import { Toolbar } from '../components/toolbar.component';
import { DownloadsTable } from '../components/downloads.table';
import { Footer } from '../components/footer.component';
import { ContextMenu } from '../components/context-menu.component';
import { SettingsModal } from '../components/settings.modal';
import { InfoModal } from '../components/info.modal';
import { AddURLModal } from '../components/add-url.modal';
import { DeleteModal } from '../components/delete.modal';

const categories: Category[] = [
  { id: 'all', name: 'All Downloads', icon: List },
  { id: 'compressed', name: 'Compressed', icon: Folder },
  { id: 'documents', name: 'Documents', icon: FileText },
  { id: 'music', name: 'Music', icon: Music },
  { id: 'programs', name: 'Programs', icon: Settings },
  { id: 'video', name: 'Video', icon: Film },
];

export const MainView: React.FC = () => {
  const {
    downloads,
    selectedIds,
    toggleSelection,
    selectAll,
    clearSelection,
    handlePause,
    handleResume,
    handleDelete,
    setDownloadSpeedLimit,
  } = useDownloads();

  const {
    settings,
    tempSettings,
    setTempSettings,
    showSettingsModal,
    setShowSettingsModal,
    openSettings,
    handleSaveSettings,
  } = useSettings();

  const { updateTheme } = useTheme();

  const [activeCategory, setActiveCategory] = useState('all');
  const [urlInput, setUrlInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number } | null>(null);
  const [fileLimitInput, setFileLimitInput] = useState<number>(0);

  const handleTempThemeChange = (theme: 'light' | 'dark' | 'system') => {
    setTempSettings({ ...tempSettings, theme });
    updateTheme(theme);
  };

  const handleCancelSettings = () => {
    updateTheme(settings.theme);
    setShowSettingsModal(false);
  };

  const handleAddDownload = async () => {
    if (!urlInput) return;
    window.api.downloads.add(urlInput);
    setUrlInput('');
    setShowAddModal(false);
  };

  const openInfo = (id: string) => {
    const d = downloads.find(dl => dl.id === id);
    if (d) {
      setFileLimitInput(d.speedLimit / 1024);
      setShowInfoModal(true);
    }
  };

  const handleSaveFileLimit = () => {
    if (selectedIds.length === 1) {
      const limit = fileLimitInput * 1024;
      setDownloadSpeedLimit(selectedIds[0], limit);
      setShowInfoModal(false);
    }
  };

  const handleContextMenu = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    if (!selectedIds.includes(id)) {
      toggleSelection(id, false, false, []);
    }
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  const onConfirmDelete = (deleteFile: boolean) => {
    handleDelete(selectedIds, deleteFile);
    setShowDeleteModal(false);
  };

  useEffect(() => {
    const handleGlobalClick = () => setContextMenu(null);
    window.addEventListener('click', handleGlobalClick);
    return () => window.removeEventListener('click', handleGlobalClick);
  }, []);

  const filteredDownloads = downloads
    .filter(d => activeCategory === 'all' || d.category === activeCategory)
    .filter(d => d.fileName.toLowerCase().includes(searchQuery.toLowerCase()) || d.url.toLowerCase().includes(searchQuery.toLowerCase()));

  const firstSelectedDownload = downloads.find(d => d.id === selectedIds[0]);

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-zinc-950 text-gray-800 dark:text-zinc-200 overflow-hidden border border-gray-200 dark:border-zinc-800 rounded-lg shadow-2xl">
      <TitleBar title="SDM - Segmented Download Manager" icon={Download} />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar 
          categories={categories} 
          activeCategory={activeCategory} 
          setActiveCategory={setActiveCategory} 
          downloads={downloads} 
        />

        <div className="flex-1 flex flex-col overflow-hidden">
          <Toolbar 
            setShowAddModal={setShowAddModal}
            selectedIds={selectedIds}
            downloads={downloads}
            handleResume={handleResume}
            handlePause={handlePause}
            onDelete={() => setShowDeleteModal(true)}
            openInfo={openInfo}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            openSettings={openSettings}
          />

          <DownloadsTable 
            downloads={filteredDownloads}
            selectedIds={selectedIds}
            toggleSelection={toggleSelection}
            selectAll={selectAll}
            clearSelection={clearSelection}
            handleContextMenu={handleContextMenu}
            formatSize={formatSize}
            formatDate={formatDate}
          />

          <Footer 
            downloads={downloads} 
            settings={settings} 
            formatSpeed={formatSpeed} 
          />
        </div>
      </div>

      {contextMenu && (
        <ContextMenu 
          x={contextMenu.x}
          y={contextMenu.y}
          selectedIds={selectedIds}
          downloads={downloads}
          handleResume={handleResume}
          handlePause={handlePause}
          openInfo={openInfo}
          onDelete={() => setShowDeleteModal(true)}
          setContextMenu={setContextMenu}
        />
      )}

      {showSettingsModal && (
        <SettingsModal 
          tempSettings={tempSettings}
          handleTempThemeChange={handleTempThemeChange}
          setTempSettings={setTempSettings}
          handleCancelSettings={handleCancelSettings}
          handleSaveSettings={handleSaveSettings}
        />
      )}

      {showInfoModal && firstSelectedDownload && (
        <InfoModal 
          selectedDownload={firstSelectedDownload}
          fileLimitInput={fileLimitInput}
          setFileLimitInput={setFileLimitInput}
          handleSaveFileLimit={handleSaveFileLimit}
          setShowInfoModal={setShowInfoModal}
          formatSize={formatSize}
        />
      )}

      {showDeleteModal && (
        <DeleteModal 
          count={selectedIds.length}
          onConfirm={onConfirmDelete}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}

      {showAddModal && (
        <AddURLModal 
          urlInput={urlInput}
          setUrlInput={setUrlInput}
          setShowAddModal={setShowAddModal}
          handleAddDownload={handleAddDownload}
        />
      )}
    </div>
  );
};
