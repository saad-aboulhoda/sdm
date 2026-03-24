import { defineWorkspace } from 'vitest/config'

export default defineWorkspace([
  {
    extends: './vite.config.ts',
    test: {
      name: 'renderer',
      environment: 'jsdom',
      include: ['src/renderer/**/*.test.{ts,tsx}'],
      exclude: ['dist/**', 'node_modules/**', 'tests/e2e/**'],
      setupFiles: ['./src/renderer/setup-tests.ts'],
    }
  },
  {
    test: {
      name: 'main',
      environment: 'node',
      include: ['src/main/**/*.test.ts'],
      exclude: ['dist/**', 'node_modules/**', 'tests/e2e/**'],
    }
  }
])
