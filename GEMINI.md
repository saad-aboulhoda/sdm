# SDM (Segmented Download Manager)

## Project Overview
This project is an Electron-based download manager, branded as **SDM (Segmented Download Manager)**. It features a multi-threaded download engine, real-time progress tracking, automatic file interception via browser extension, and automatic file categorization.

### Main Technologies
- **Electron:** Core desktop application framework.
- **React:** Frontend UI library.
- **Vite:** Build tool and development server for the renderer process.
- **Tailwind CSS:** Utility-first CSS framework for styling.
- **TypeScript:** Typed superset of JavaScript used throughout the project.
- **Axios:** For making HTTP requests, specifically for the multi-threaded download logic.

### Architecture
- **Main Process (`src/main`):** Manages the application lifecycle, window creation, and IPC communication.
  - `main.ts`: Entry point, window management, and IPC handlers.
  - `download-worker.ts`: Implements the multi-threaded download engine using HTTP Range requests.
- **Renderer Process (`src/renderer`):** The React-based frontend.
  - `App.tsx`: Main UI component, handling categories and the download list.
- **Preload Script (`src/preload.ts`):** Securely exposes IPC methods to the renderer process.

## Building and Running

### Development
1.  **Install dependencies:**
    ```bash
    npm install
    ```
    *Note: If Electron fails to install its post-install script, use `npm install --ignore-scripts`.*

2.  **Run in development mode:**
    ```bash
    npm run dev
    ```
    This command concurrently starts the Vite development server for the renderer and the TypeScript compiler (in watch mode) for the main process, followed by launching Electron.

### Production
1.  **Build the project:**
    ```bash
    npm run build
    ```
    This compiles the main process and builds the renderer for production.

2.  **Start the production build:**
    ```bash
    npm start
    ```

## Development Conventions

### Coding Style
- **TypeScript:** Use strong typing for all functions and components.
- **React Components:** Prefer functional components with hooks.
- **Electron IPC:** Use `contextIsolation: true` and `nodeIntegration: false` for security, communicating through the preload script.
- **Styling:** Use Tailwind CSS for all styling needs.

### Features Logic
- **Multi-threading:** The `DownloadWorker` uses 8 threads by default, splitting files into segments based on the `Content-Length` header and using HTTP Range requests.
- **Categorization:** Files are categorized into `compressed`, `documents`, `music`, `programs`, or `video` based on their file extension.
- **Pause/Resume:** Supported for servers that accept range requests (`Accept-Ranges: bytes`).

## Key Files
- `package.json`: Project configuration, scripts, and dependencies.
- `src/main/main.ts`: Main process entry point.
- `src/main/download-worker.ts`: Core download engine logic.
- `src/renderer/App.tsx`: Main React UI.
- `src/preload.ts`: IPC bridge definition.
- `vite.config.ts`: Vite configuration for the renderer process.
- `tsconfig.json`: TypeScript configuration for the main process.
