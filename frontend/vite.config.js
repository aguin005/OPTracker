import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Lists every built file in precache.json, so the service worker can save all
// the pictures and fonts for offline use, and clear out old ones later.
function precacheList() {
  return {
    name: 'precache-list',
    enforce: 'post',
    generateBundle(options, bundle) {
      const files = Object.keys(bundle).filter((name) => name.startsWith('assets/'))
      this.emitFile({ type: 'asset', fileName: 'precache.json', source: JSON.stringify(files) })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), precacheList()],
  // Relative asset paths, so the build works from any folder, including the
  // /OPTracker/ path GitHub Pages serves this repository's site from.
  base: './',
})
