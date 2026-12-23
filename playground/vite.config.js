import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const path = (file) => fileURLToPath(new URL(file, import.meta.url))

export default defineConfig(({ mode }) => {
  const built = mode === 'dist'
  return {
    root: path('.'),
    plugins: [react()],
    define: { __LIBRARY_SOURCE__: JSON.stringify(built ? 'dist' : 'src') },
    resolve: {
      alias: [
        {
          find: 'lightwallet-kit/styles.css',
          replacement: path(built ? '../dist/styles.css' : '../src/styles.css'),
        },
        { find: /^lightwallet-kit$/, replacement: path(built ? '../dist/index.js' : '../src/index.ts') },
      ],
    },
    server: { port: 5173, open: true, fs: { allow: [path('..')] } },
  }
})
