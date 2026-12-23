// 빌드 전에 src/metrics.json을 새로 받는다. npm run build가 부른다. 못 받은 값은 저장소에 있던 값을 둔다.
// 사용자 수는 콘솔 서버가 매시 내보내는 공개 집계다. PostHog, GA4 토큰은 콘솔 서버에만 있고 여기로 오지 않는다.
import { readFileSync, writeFileSync } from 'node:fs'
import { LIVE_URL, merge } from '../src/metrics.js'

const FILE = new URL('../src/metrics.json', import.meta.url)
const REPO = 'woowacourse-teams/2026-to-discount'
const m = JSON.parse(readFileSync(FILE, 'utf8'))
const get = async (url, headers) => {
  const r = await fetch(url, { headers, signal: AbortSignal.timeout(20000) })
  if (!r.ok) throw new Error(`${r.status} ${new URL(url).pathname}`)
  return r.json()
}
const gh = path => get('https://api.github.com/' + path, process.env.GITHUB_TOKEN ? { authorization: 'Bearer ' + process.env.GITHUB_TOKEN } : {})
const count = async q => (await gh('search/issues?per_page=1&q=' + encodeURIComponent(`repo:${REPO} ${q}`))).total_count
const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10)

const jobs = {
  users: async () => merge(m, await get(LIVE_URL)),
  repo: async () => {
    const [who, myPrs, prs, issues] = await Promise.all([gh(`repos/${REPO}/contributors`), count('is:pr author:nn98'), count('is:pr'), count('is:issue')])
    const commits = who.find(x => x.login === 'nn98').contributions
    Object.assign(m, { commits, myPrs, prs, issues, repoAsOf: today })
  },
  brands: async () => {
    const n = (await get('https://bebeggars.duckdns.org/api/brands')).filter(b => b.offers.length).length
    if (n) Object.assign(m, { brands: n, brandsAsOf: today })
  },
}
await Promise.all(Object.entries(jobs).map(([k, f]) => f().catch(e => console.warn(`${k} 못 받음, 지난 값 유지: ${e.message}`))))
writeFileSync(FILE, JSON.stringify(m, null, 2) + '\n')
console.log('지표', JSON.stringify(m))
