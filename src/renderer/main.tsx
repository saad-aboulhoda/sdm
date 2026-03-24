import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './app.wrapper';
import DownloadDialog from './download-dialog.wrapper';
import './index.css';

const getWindowType = () => {
  const hash = window.location.hash;
  
  // Handle both with and without leading slash
  if (hash.startsWith('#/download-dialog') || hash.startsWith('#download-dialog')) {
    return 'download-dialog';
  }
  return 'main';
};

const windowType = getWindowType();

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    {windowType === 'download-dialog' ? <DownloadDialog /> : <App />}
  </React.StrictMode>
);
