// 화면에 쓰는 바뀌는 숫자. 빌드 때 받은 metrics.json으로 시작하고, 브라우저가 열릴 때 콘솔의 매시 집계로 덮는다
export const LIVE_URL = 'https://bebeggars.duckdns.org/ops/public-metrics.json'

// 누적과 최대값이라 줄어들 수 없다. 줄었거나 숫자가 아니면 잘못 받은 것으로 보고 통째로 버린다
export function merge(m, live) {
  const keys = ['activeUsers', 'maxDau', 'maxWau']
  if (!/^\d{4}-\d\d-\d\d/.test(live?.asOf) || !keys.every(k => Number.isInteger(live[k]) && live[k] >= m[k])) throw new Error('공개 집계 값이 이상하다')
  for (const k of keys) m[k] = live[k]
  m.asOf = live.asOf.slice(0, 10)
}
export const num = n => n.toLocaleString('en-US')
