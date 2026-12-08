import { copyFile } from 'node:fs/promises'
import { defineConfig } from 'vite'

const BASE = '/'

/**
 * GitHub Pages par 404 fallback: built index.html ki copy.
 * Preview key ab kahin build me nahi jaati (?key= query se aati hai).
 */
function notFoundFallback() {
  return {
    name: '404-fallback',
    apply: 'build',
    async closeBundle() {
      try {
        await copyFile('dist/index.html', 'dist/404.html')
      } catch {
        /* build output missing — kuch copy karne ko nahi */
      }
    },
  }
}

export default defineConfig({
  base: BASE,
  plugins: [notFoundFallback()],
})
