# SDM: Segmented Download Manager

[![CI](https://github.com/saad-aboulhoda/sdm/actions/workflows/ci.yml/badge.svg)](https://github.com/saad-aboulhoda/sdm/actions/workflows/ci.yml)
![Electron](https://img.shields.io/badge/Electron-27-47848F)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6)

**A desktop download manager that splits each file into segments and downloads them in parallel.**
Downloads survive restarts, can be paused and resumed, are throttled by a configurable speed limit,
and can be sent straight from the browser through a companion extension.

![SDM main window with sample downloads](docs/screenshot.png)

## Features

- **Segmented downloads:** files are split into ranges (8 threads by default) fetched in parallel with HTTP `Range` requests, then merged. Falls back to a single connection when the server doesn't support ranges.
- **Persistent queue:** a configurable number of downloads run at once; the rest wait their turn. The queue is saved to disk, and downloads that were running when the app closed come back **paused**, never half-restarted.
- **Pause / resume** for servers that accept range requests, and detection of files that were moved or deleted.
- **Speed limit** with a token-bucket rate limiter shared by all segments of a download.
- **Browser extension** (Manifest V3) that sends links to the app through a local HTTP endpoint.
- **Automatic categories:** compressed, documents, music, programs, video.

## Architecture

```mermaid
flowchart LR
    EXT[Browser extension] -- "POST /download (localhost)" --> SRV[Express server]
    subgraph Main process
        SRV --> Q[QueueManager]
        Q --> E1[DownloadEngine]
        Q --> E2[DownloadEngine]
        E1 --> TB[TokenBucket]
        Q --> H[(History store)]
    end
    UI[React renderer] <-- "IPC (preload, context isolation)" --> Q
```

- **Main process** (`src/main`): services are defined as interfaces (`core/facade`) with implementations in `core/impl`, wired with **InversifyJS** dependency injection so they can be swapped and mocked in tests.
- **Renderer** (`src/renderer`): React + Tailwind UI. It talks to the main process only through a preload script (`contextIsolation: true`, `nodeIntegration: false`).

## Tech stack

Electron · TypeScript · React · Vite · Tailwind CSS · Express · InversifyJS · Axios · electron-store · Vitest · Playwright

## Getting started

```bash
npm install
npm run dev        # Vite dev server + Electron
npm run dist       # build installers (Windows NSIS, Linux AppImage/deb, macOS dmg)
```

To use the browser extension, load the `browser-extension` folder as an unpacked extension in Chrome
(`chrome://extensions` → Developer mode → Load unpacked).

## Tests

```bash
npm test           # unit tests (Vitest): download engine, queue, rate limiter
npm run test:e2e   # end-to-end tests (Playwright for Electron)
npm run typecheck
```

The unit tests mock the network and file system, so they run in CI without Electron.

## License

[MIT](LICENSE)
