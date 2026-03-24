# Testing and Refactoring Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Standardize naming conventions, integrate historyStore into DI, and set up Vitest and Playwright testing frameworks.

**Architecture:** 
- Refactor all files to use `kebab-case.type.ts` naming.
- Introduce an `IHistoryStore` interface and register it in the Inversify container.
- Configure Vitest with a workspace for separate Main and Renderer environments.
- Configure Playwright for Electron-specific E2E tests.

**Tech Stack:** Vitest, Playwright, Inversify, TypeScript, React.

---

### Task 1: Refactor Main Process Naming (Part 1: Core & Interfaces)

**Files:**
- Modify: `src/main/core/facade/DownloadEngine.ts` -> `src/main/core/facade/download-engine.facade.ts`
- Modify: `src/main/core/facade/QueueManager.ts` -> `src/main/core/facade/queue-manager.facade.ts`
- Modify: `src/main/core/facade/ServerService.ts` -> `src/main/core/facade/server-service.facade.ts`
- Modify: `src/main/core/facade/TokenBucket.ts` -> `src/main/core/facade/token-bucket.facade.ts`
- Modify: `src/main/core/impl/DownloadEngineImpl.ts` -> `src/main/core/impl/download-engine.impl.ts`
- Modify: `src/main/core/impl/QueueManagerImpl.ts` -> `src/main/core/impl/queue-manager.impl.ts`
- Modify: `src/main/core/impl/ExpressServerService.ts` -> `src/main/core/impl/express-server-service.impl.ts`
- Modify: `src/main/core/impl/TokenBucketImpl.ts` -> `src/main/core/impl/token-bucket.impl.ts`

- [ ] **Step 1: Rename files and update imports.**
- [ ] **Step 2: Verify build still passes.**
- [ ] **Step 3: Commit.**

---

### Task 2: Refactor Main Process Naming (Part 2: Controllers, Handlers, DI, Utils)

**Files:**
- Modify: `src/main/controller/MainController.ts` -> `src/main/controller/main.controller.ts`
- Modify: `src/main/controller/SettingsController.ts` -> `src/main/controller/settings.controller.ts`
- Modify: `src/main/handler/ExtentionHandler.ts` -> `src/main/handler/extension.handler.ts`
- Modify: `src/main/handler/QueueManagerHandler.ts` -> `src/main/handler/queue-manager.handler.ts`
- Modify: `src/main/WindowManager.ts` -> `src/main/window-manager.ts`
- Modify: `src/main/di/container.ts` -> `src/main/di/di.container.ts`
- Modify: `src/main/di/types.ts` -> `src/main/di/di.types.ts`
- Modify: `src/main/main.ts` -> `src/main/main.ts` (Keep as is, entry point)
- Modify: `src/main/utils.ts` -> `src/main/main.utils.ts`

- [ ] **Step 1: Rename remaining main process files and update imports.**
- [ ] **Step 2: Verify build still passes.**
- [ ] **Step 3: Commit.**

---

### Task 3: Refactor Renderer Process Naming

**Files:**
- Modify: `src/renderer/App.tsx` -> `src/renderer/app.view.tsx`
- Modify: `src/renderer/DownloadDialog.tsx` -> `src/renderer/download-dialog.view.tsx`
- Modify: `src/renderer/components/AddURLModal.tsx` -> `src/renderer/components/add-url.modal.tsx`
- Modify: `src/renderer/components/DownloadsTable.tsx` -> `src/renderer/components/downloads.table.tsx`
- Modify: `src/renderer/hooks/useDownloads.ts` -> `src/renderer/hooks/use-downloads.hook.ts`
- Modify: `src/renderer/views/DownloadDialogView.tsx` -> `src/renderer/views/download-dialog.view.tsx`
- Modify: `src/renderer/views/MainView.tsx` -> `src/renderer/views/main.view.tsx`
- Modify: `src/renderer/utils.ts` -> `src/renderer/renderer.utils.ts`

- [ ] **Step 1: Rename all renderer process files to follow kebab-case.type.ts.**
- [ ] **Step 2: Rename any remaining files in src/shared/ (e.g., types.ts -> shared.types.ts).**
- [ ] **Step 3: Verify build still passes.**
- [ ] **Step 4: Commit.**

---

### Task 4: HistoryStore DI Integration

**Files:**
- Create: `src/main/database/history-store.interface.ts`
- Modify: `src/main/database/historyStore.ts` -> `src/main/database/history-store.impl.ts`
- Modify: `src/main/di/di.types.ts`
- Modify: `src/main/di/di.container.ts`
- Modify: `src/main/core/impl/queue-manager.impl.ts`

- [ ] **Step 1: Create IHistoryStore interface.**
- [ ] **Step 2: Refactor HistoryStore to implement IHistoryStore and use @injectable().**
- [ ] **Step 3: Update DI container to bind IHistoryStore.**
- [ ] **Step 4: Inject IHistoryStore into QueueManagerImpl.**
- [ ] **Step 5: Verify build passes.**
- [ ] **Step 6: Commit.**

---

### Task 5: Setup Vitest Workspace

**Files:**
- Create: `vitest.workspace.ts`
- Create: `src/renderer/setup-tests.ts`
- Modify: `package.json`

- [ ] **Step 1: Install Vitest, jsdom, and React Testing Library.**
- [ ] **Step 2: Create Vitest workspace configuration for main (node) and renderer (jsdom).**
- [ ] **Step 3: Create src/renderer/setup-tests.ts with RTL imports.**
- [ ] **Step 4: Add test scripts to package.json.**
- [ ] **Step 5: Commit.**

---

### Task 6: Initial Unit Tests for DownloadEngine

**Files:**
- Create: `src/main/core/impl/download-engine.impl.test.ts`

- [ ] **Step 1: Write tests for DownloadEngine initialization and segment splitting.**
- [ ] **Step 2: Mock axios and fs to test start() method.**
- [ ] **Step 3: Run Vitest to verify tests pass.**
- [ ] **Step 4: Commit.**

---

### Task 7: Setup Playwright for Electron

**Files:**
- Create: `playwright.config.ts`
- Create: `tests/e2e/smoke.spec.ts`

- [ ] **Step 1: Install Playwright and @playwright/test.**
- [ ] **Step 2: Create Playwright configuration for Electron.**
- [ ] **Step 3: Write a basic smoke test to launch the app.**
- [ ] **Step 4: Run E2E tests to verify setup.**
- [ ] **Step 5: Commit.**
