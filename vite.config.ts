import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// `npm run dev` serves the playground (index.html at the root); `npm run build` builds the library (ESM + one CSS file).
export default defineConfig({
  plugins: [react()],
  publicDir: 'playground/public',
  build: {
    outDir: 'dist',
    target: 'es2023',
    sourcemap: true,
    copyPublicDir: false,
    cssCodeSplit: false,
    lib: { entry: 'src/lib.ts', formats: ['es'], fileName: 'index', cssFileName: 'styles' },
    rollupOptions: { external: ['react', 'react/jsx-runtime'] },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
})
