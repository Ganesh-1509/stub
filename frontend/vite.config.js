import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // The browser talks to the same origin; Vite forwards /api to FastAPI.
    proxy: { '/api': 'http://localhost:8000' },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    // tdd-guard reads the latest results from <repo>/.claude/tdd-guard/data (computed, not hard-coded).
    reporters: [
      'default',
      ['tdd-guard-vitest', { projectRoot: fileURLToPath(new URL('..', import.meta.url)) }],
    ],
    css: false,
  },
})
