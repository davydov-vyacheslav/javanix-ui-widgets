import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// `npm run dev` serves the gallery (index.html at the root, playground/). `npm run build` builds the library (ESM + one
// CSS file). `npm run build:gallery` (--mode gallery) builds the gallery as a static site; pass `--base /<repo>/` for Pages.
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  publicDir: 'playground/public',
  build:
    mode === 'gallery'
      ? { outDir: 'gallery-dist', target: 'es2023' }
      : {
          outDir: 'dist',
          target: 'es2023',
          sourcemap: true,
          copyPublicDir: false,
          cssCodeSplit: false,
          lib: { entry: 'src/lib.ts', formats: ['es'], fileName: 'index', cssFileName: 'styles' },
          rollupOptions: { external: ['react', 'react/jsx-runtime', 'react-dom'] },
        },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
}))
