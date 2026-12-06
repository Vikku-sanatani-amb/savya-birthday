import { copyFile, mkdir } from 'node:fs/promises'
import { defineConfig } from 'vite'
import { CONFIG } from './src/config.js'

const BASE = '/savya-birthday/'

/**
 * GitHub Pages par extra entry points: 404 fallback aur preview key ka page,
 * dono built index.html ki copies (assets absolute hote hain).
 */
function extraPages() {
  return {
    name: 'extra-pages',
    apply: 'build',
    async closeBundle() {
      try {
        await copyFile('dist/index.html', 'dist/404.html')
        const key = String(CONFIG.previewKey || '').trim()
        if (key) {
          await mkdir(`dist/key=${key}`, { recursive: true })
          await copyFile('dist/index.html', `dist/key=${key}/index.html`)
        }
      } catch {
        /* build output missing — kuch copy karne ko nahi */
      }
    },
  }
}

export default defineConfig({
  base: BASE,
  plugins: [extraPages()],
})
