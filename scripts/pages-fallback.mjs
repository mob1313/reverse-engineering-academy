import { copyFileSync, existsSync } from 'node:fs'

if (!existsSync('dist/index.html')) {
  throw new Error('dist/index.html is missing; run vite build first')
}

copyFileSync('dist/index.html', 'dist/404.html')
console.log('wrote dist/404.html SPA fallback')
