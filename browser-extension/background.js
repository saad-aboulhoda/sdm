const INTERCEPT_EXTENSIONS = [
  'zip', 'rar', '7z', 'tar', 'gz', 'exe', 'msi', 'bin', 'iso',
  'mp3', 'wav', 'wma', 'mp4', 'mkv', 'avi', 'mov', 'flv',
  'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx',
  'deb', 'rpm', 'dmg', 'pkg', 'pdf'
];

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "download-with-sdm",
    title: "Download with SDM",
    contexts: ["link"]
  });
});

async function sentToSDM(url) {
  try {
    const response = await fetch('http://localhost:19912/download', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });
    return response.ok;
  } catch (error) {
    console.error('Failed to connect to SDM:', error);
    return false;
  }
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "download-with-sdm" && info.linkUrl) {
    sentToSDM(info.linkUrl);
  }
});

// Automatic download detection
chrome.downloads.onCreated.addListener(async (downloadItem) => {
  // 1. Ignore downloads that we've already handled or are internal
  if (downloadItem.url.startsWith('blob:') || downloadItem.url.startsWith('data:')) return;

  // 2. Check extension to see if we should intercept
  const extension = downloadItem.filename ? downloadItem.filename.split('.').pop().toLowerCase() : '';
  const urlExtension = downloadItem.url.split(/[#?]/)[0].split('.').pop().toLowerCase();
  
  const shouldIntercept = INTERCEPT_EXTENSIONS.includes(extension) || INTERCEPT_EXTENSIONS.includes(urlExtension);

  if (shouldIntercept) {
    // 3. IMMEDIATELY pause the browser download to stop data flow
    chrome.downloads.pause(downloadItem.id);

    // 4. Send to our app
    const success = await sentToSDM(downloadItem.url);

    if (success) {
      // 5. App took it! Cancel and remove from browser history
      chrome.downloads.cancel(downloadItem.id);
      chrome.downloads.erase({ id: downloadItem.id });
    } else {
      // 6. App failed or isn't running, let the browser handle it
      chrome.downloads.resume(downloadItem.id);
    }
  }
});
