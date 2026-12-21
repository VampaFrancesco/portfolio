import { projectPages } from './projects/pages.js'
import { walletPlugin } from './wallet/plugin.js'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'

export default defineConfig({
  plugins: [tailwindcss(), walletPlugin()],
  build: {
    rolldownOptions: {
      input: {
        ...projectPages(import.meta.dirname),
        main: resolve(import.meta.dirname, 'index.html'),
        english: resolve(import.meta.dirname, 'en/index.html'),
        englishPrivacy: resolve(import.meta.dirname, 'en/privacy/index.html'),
        privacy: resolve(import.meta.dirname, 'privacy/index.html'),
        missing: resolve(import.meta.dirname, '404.html'),
      },
    },
  },
})
