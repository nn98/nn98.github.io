// 빌드한 PDF 화면(#print)을 헤드리스 크롬으로 인쇄해 dist/kimyunseo-portfolio.pdf를 만든다. npm run build가 부른다.
import { execFile } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { promisify } from 'node:util'
import { preview } from 'vite'

const chrome = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(p => p && existsSync(p))
if (!chrome) throw new Error('크롬을 찾지 못했다. CHROME_PATH에 실행 파일 경로를 넣는다')

const out = resolve('dist/kimyunseo-portfolio.pdf')
const profile = mkdtempSync(join(tmpdir(), 'pdf-'))
const server = await preview({ preview: { port: 4198 } })
try {
  await promisify(execFile)(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${profile}`,
    ...(process.env.CI ? ['--no-sandbox'] : []),
    '--virtual-time-budget=10000', '--no-pdf-header-footer', `--print-to-pdf=${out}`, server.resolvedUrls.local[0] + "#print"], { timeout: 60000 })
  const kb = Math.round(statSync(out).size / 1024)
  // 화면이 비었거나 한글 글꼴을 못 받은 PDF를 배포하지 않는다(정상 1.3MB 이상, 한글이 빠진 판은 642KB였다)
  if (kb < 1000) throw new Error(`PDF가 너무 작다(${kb}KB). 화면이 비었거나 글꼴을 받지 못했다`)
  console.log(`PDF ${kb}KB ${out}`)
} finally {
  await server.close()
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
process.exit(0)
