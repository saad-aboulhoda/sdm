# Testing and Refactoring Design

## Overview
This document outlines the strategy for introducing automated tests (Unit and E2E) and refactoring the project naming conventions for SDM (Segmented Download Manager).

## Goals
1.  **Refactor Naming:** Standardize file naming to `kebab-case.type.ts` (e.g., `main.controller.ts`).
2.  **DI Integration:** Move `historyStore` into the Inversify DI container to enable easier mocking.
3.  **Unit Testing:** Set up Vitest with a workspace for both Main (Node.js) and Renderer (React/jsdom) processes.
4.  **E2E Testing:** Set up Playwright for Electron to verify full application flows.
5.  **Mocking:** Use `vi.mock` for external dependencies like `axios` and `fs` to isolate tests from the network and disk.

---

## 1. Refactoring & Dependency Injection

### Naming Conventions
-   **Old:** `PascalCase` (e.g., `DownloadEngineImpl.ts`)
-   **New:** `kebab-case.type.ts` (e.g., `download-engine.impl.ts`)
-   **Scope:** All files in `src/main` and `src/renderer`.

### HistoryStore DI Integration
-   **Interface:** `IHistoryStore` in `src/main/database/history-store.interface.ts`.
-   **Implementation:** Rename `historyStore.ts` to `history-store.impl.ts`.
-   **Binding:** Update `src/main/di/container.ts` and `src/main/di/types.ts`.
-   **Injection:** Update `QueueManagerImpl` and other consumers to use `@inject(TYPES.HistoryStore)`.

---

## 2. Testing Setup

### Vitest Workspace (`vitest.workspace.ts`)
-   **Main Project:**
    -   `environment: 'node'`
    -   `include: ['src/main/**/*.test.ts']`
-   **Renderer Project:**
    -   `environment: 'jsdom'`
    -   `include: ['src/renderer/**/*.test.tsx']`
    -   `setupFiles: ['./src/renderer/setup-tests.ts']`

### Playwright for Electron (`playwright.config.ts`)
-   Configure for Electron using `_electron.launch()`.
-   **Location:** `tests/e2e/` (e.g., `tests/e2e/download.spec.ts`).

### NPM Scripts
```json
{
  "test": "vitest",
  "test:ui": "vitest --ui",
  "test:e2e": "playwright test",
  "test:all": "npm run test && npm run test:e2e"
}
```

---

## 3. Mocking & Validation Strategy

### Mocking Network (`axios`)
-   Use `vi.mock('axios')` to simulate:
    -   `axios.head`: Range support, Content-Length.
    -   `axios.get`: Stream responses with chunks.
    -   Error states (404, 500, network loss).

### Mocking File System (`fs`)
-   Use `vi.mock('fs')` or `memfs` for Main process unit tests to:
    -   Simulate file availability (`getAvailablePath`).
    -   Verify data writing without touching real disk.
    -   Simulate disk full or permission errors.

### Testing the Facade
-   Tests for `DownloadEngine` will target the interface but use `DownloadEngineImpl` during execution.
-   Focus on behavior (starting, pausing, resuming, progress updates) rather than internal implementation details.

---

## 4. Implementation Plan (Summary)
1.  **Refactor Naming:** Perform a bulk rename of files and update imports.
2.  **DI Update:** Refactor `historyStore` into an injectable service.
3.  **Setup Vitest:** Install dependencies and create workspace configuration.
4.  **Setup Playwright:** Install dependencies and create Electron configuration.
5.  **Initial Tests:** Write unit tests for `DownloadEngine` and `QueueManager` as a proof of concept.
