import { app, BrowserWindow } from "electron";
import * as path from "path";
import * as fs from "fs";
import axios from "axios";

export function isDev(): boolean {
  if (process.env.NODE_ENV === "production") return false;
  return process.env.NODE_ENV === "development" || !app.isPackaged;
}

export function getPreloadPath() {
  return path.join(__dirname, "../preload/index.js");
}

export function loadFrontEnd(window: BrowserWindow) {
  if (isDev()) {
    window.loadURL("http://localhost:3000");
  } else {
    window.loadFile(path.join(__dirname, "../renderer/index.html"));
  }
}

export function loadDownloadDialog(window: BrowserWindow, url: string) {
  const hash = `#download-dialog?url=${encodeURIComponent(url)}`;
  if (isDev()) {
    window.loadURL(`http://localhost:3000/${hash}`);
  } else {
    window.loadFile(path.join(__dirname, "../renderer/index.html"), {
      hash: `download-dialog?url=${url}`,
    });
  }
}

export function getAvailablePath(filePath: string): string {
  if (!fs.existsSync(filePath)) {
    return filePath;
  }

  const dirname = path.dirname(filePath);
  const ext = path.extname(filePath);
  const basename = path.basename(filePath, ext);

  let counter = 1;
  let newPath = filePath;

  while (fs.existsSync(newPath)) {
    newPath = path.join(dirname, `${basename} (${counter})${ext}`);
    counter++;
  }

  return newPath;
}

export function getCategory(fileName: string): string {
  const ext = path.extname(fileName).toLowerCase().substring(1);
  const map: { [key: string]: string } = {
    zip: "compressed",
    rar: "compressed",
    "7z": "compressed",
    tar: "compressed",
    pdf: "documents",
    doc: "documents",
    docx: "documents",
    txt: "documents",
    mp3: "music",
    wav: "music",
    flac: "music",
    mp4: "video",
    mkv: "video",
    avi: "video",
    mov: "video",
    exe: "programs",
    msi: "programs",
    deb: "programs",
  };
  return map[ext] || "all";
}

export function getFileNameFromHeaders(headers: any, url: string): string {
  const disposition = headers["content-disposition"];
  if (disposition && disposition.includes("filename=")) {
    const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
    const matches = filenameRegex.exec(disposition);
    if (matches != null && matches[1]) {
      return matches[1].replace(/['"]/g, "");
    }
  }
  return path.basename(new URL(url).pathname) || "download";
}

export interface URLMetadata {
  success: boolean;
  url?: string;
  fileName?: string;
  size?: number;
  acceptRanges?: boolean;
  category?: string;
  error?: string;
  defaultPath?: string;
}

export async function getURLMetadata(url: string): Promise<URLMetadata> {
  try {
    const response = await axios.head(url, { timeout: 10000 });
    const fileName = getFileNameFromHeaders(response.headers, url);
    return {
      success: true,
      url,
      fileName,
      size: parseInt(String(response.headers["content-length"] ?? "0"), 10),
      acceptRanges: response.headers["accept-ranges"] === "bytes",
      category: getCategory(fileName),
    };
  } catch (error) {
    // try GET with Range 0-0 as fallback
    try {
      const response = await axios.get(url, {
        headers: { Range: "bytes=0-0" },
        timeout: 10000,
        responseType: "stream",
      });
      response.data.destroy(); // stop reading
      const fileName = getFileNameFromHeaders(response.headers, url);
      return {
        success: true,
        url,
        fileName,
        size: parseInt(String(response.headers["content-length"] ?? "0"), 10), // might be wrong with Range header
        acceptRanges: response.status === 206,
        category: getCategory(fileName),
      };
    } catch (e) {
      return { success: false, error: (error as any).message };
    }
  }
}
