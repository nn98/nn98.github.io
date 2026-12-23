import baked from './metrics.json'
import { LIVE_URL, merge } from './metrics.js'

export const LIVE = { ...baked }

// 늦거나 실패하면 빌드 때 값으로 그린다
export const loadLive = () => fetch(LIVE_URL, { credentials: 'omit', signal: AbortSignal.timeout(1200) })
  .then(r => r.ok ? r.json() : Promise.reject(new Error(r.status))).then(x => merge(LIVE, x)).catch(() => {})
