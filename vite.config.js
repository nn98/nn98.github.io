import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

// 상대 경로로 빌드해 github.io와 claude 아티팩트 양쪽에서 같은 결과물을 쓴다
export default defineConfig({
  plugins: [react(), {
    name: 'metrics-in-html',
    transformIndexHtml: { order: 'pre', handler(html) {
      const m = JSON.parse(readFileSync(new URL('./src/metrics.json', import.meta.url)))
      return html.replace('%USERS%', m.activeUsers.toLocaleString('en-US')).replace('%ASOF%', m.asOf)
    } },
  }],
  base: './',
})
