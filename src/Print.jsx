// 제출용 PDF 화면(#print). 웹과 같은 content.js, data.js를 읽고, A4 한 장마다 내용이 끝나게 나눈다.
// npm run build가 이 화면을 크롬으로 인쇄해 kimyunseo-portfolio.pdf를 만든다(scripts/pdf.mjs). 장이 넘치면 화면에서 빨간 테두리로 보인다.
// 넘치면 글자를 줄이지 말고 장을 나눈다(가독성 우선, 2026-12-06)
import { useEffect, useRef } from 'react'
import { experiences, projects, IMG } from './data.js'
import { profile, awards, olderProjects, diagrams, skillGroups, projectResume, woowaResume } from './content.js'

const proj = t => ({ ...projects.find(p => p.title === t), ...projectResume[t] })
const SE = proj('SaveEats')
const TB = proj('Turbom (터봄)')
const [woowa, baton, ta] = experiences
const SITE = 'https://nn98.github.io/'
// 트러블슈팅은 길이에 맞춰 장마다 묶는다. 넘치면 이 묶음을 나눈다
const SE_TR = [2, 2, 2, 2, 2]
const TB_TR = [2, 2]
const chunk = (xs, ns) => ns.map((n, i) => xs.slice(ns.slice(0, i).reduce((a, b) => a + b, 0)).slice(0, n))
const TOTAL = 8 + SE_TR.length + TB_TR.length
// 링크는 PDF에 주소를 글자로 적는다(제출 요건)
const Links = ({ xs }) => <div className="links">{xs.map(([l, u]) => <a key={l} href={u}>{l} <span>{decodeURI(u).replace('https://', '').replace('?plain=1', '')}</span></a>)}</div>

// **굵게**, `코드`, [글자](주소)만 살린다
function R({ t }) {
  return t.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/).map((p, i) =>
    p.startsWith('[') ? <a key={i} href={p.slice(p.indexOf('](') + 2, -1)}>{p.slice(1, p.indexOf(']('))}</a>
    : p.startsWith('**') ? <b key={i}>{p.slice(2, -2)}</b> : p.startsWith('`') ? <code key={i}>{p.slice(1, -1)}</code> : p)
}

// [제목, 문장, 링크?] 카드와 목록
const Det = ({ d: [k, v, u] }) => <div className="card"><h4>{u ? <a href={u}>{k}</a> : k}</h4><p><R t={v} /></p></div>
const Topics = ({ xs }) => <ul className="topics">{xs.map(([k, v, u]) => <li key={k}><b>{u ? <a href={u}>{k}</a> : k}</b> <R t={v} /></li>)}</ul>

function Page({ n, label, children }) {
  return (
    <section className="page">
      <header className="ph"><span>{label}</span><span>김윤서 | Server Developer</span></header>
      <div className="body">{children}</div>
      <footer className="pf"><span>{SITE}</span><span>{n} / {TOTAL}</span></footer>
    </section>
  )
}

const Stats = ({ xs }) => <div className="stats">{xs.map(([n, l]) => <div key={l} className="stat"><b>{n}</b><span>{l}</span></div>)}</div>
const Chips = ({ xs }) => <div className="chips">{xs.map(t => <span key={t}>{t}</span>)}</div>
const Bul = ({ xs }) => <ul>{xs.map(x => <li key={x}><R t={x} /></li>)}</ul>

function Flow({ f }) {
  return (
    <div className="flow"><em>{f.label}</em>
      {f.nodes.map((n, k) => typeof n === 'string'
        ? <i key={k}>{n && <small>{n}</small>}→</i>
        : <span key={k} className={n[2] ? 'key' : ''}>{n[0]}{n[1] && <small>{n[1]}</small>}</span>)}
    </div>
  )
}

// 트러블슈팅은 웹 카드와 같은 줄을 모두 싣는다
function Trouble({ t }) {
  return (
    <div className="tr">
      <h4>{t.issue}</h4>
      {[['제약', t.constraint], ['상황', t.context], ['선택지', t.options], ['해결', t.solution], ['배움', t.learning]].filter(r => r[1])
        .map(([k, v]) => <p key={k}><em>{k}</em><span><R t={v} /></span></p>)}
    </div>
  )
}

function ProjectHead({ p, sub }) {
  return (
    <div className="phd">
      <div><h2>{p.title}<small>{p.summary}</small></h2><div className="meta">{p.period} | {p.team} | {p.role}</div></div>
      {sub && <div className="tag">{sub}</div>}
    </div>
  )
}

export default function Print() {
  const root = useRef(null)
  useEffect(() => {
    document.title = '김윤서_포트폴리오'
    // 넘친 장 표시: 화면에서만 보인다
    const mark = () => root.current?.querySelectorAll('.body').forEach(b => b.classList.toggle('over', b.scrollHeight > b.clientHeight + 1))
    document.fonts?.ready.then(mark); mark()
  }, [])

  return (
    <div className="print" ref={root}>
      <style>{CSS}</style>
      <div className="bar">
        <a href="#">← 웹 화면으로</a>
        <a className="save" href="./kimyunseo-portfolio.pdf" download="김윤서_포트폴리오.pdf">PDF로 저장</a>
      </div>

      {/* 1. 프로필: 이 장만 봐도 누구인지, 무엇을 했는지, 어떻게 연락하는지 */}
      <Page n={1} label="Profile">
        <div className="hero">
          <img src={IMG.profile} alt="" />
          <div>
            <h1>{profile.name}</h1>
            <div className="role">{profile.roles[0]}</div>
            <div className="contact">
              <span>{profile.email}</span>
              <a href={SITE}>nn98.github.io</a>
              {profile.links.map(([l, u]) => <a key={l} href={u}>{u.replace('https://', '')}</a>)}
            </div>
          </div>
        </div>
        <p className="lead">{profile.tagline}</p>
        <p className="muted">{profile.bio}</p>
        <div className="g2">
          <a className="stat svc" href={profile.service.url}><b>{profile.service.name} ↗</b><span>운영 중인 서비스 | {profile.service.desc}</span><span>{profile.service.url.replace('https://', '')}</span></a>
          <div className="stat"><b>{profile.users[0]}</b><span>{profile.users[1]}</span></div>
        </div>
        <h3>핵심 역량</h3>
        <div className="g3">{profile.summary.map(s => <div key={s.head} className="card"><em>{s.label}</em><h4>{s.head}</h4><p><R t={s.text} /></p></div>)}</div>
        <h3>기술 스택</h3>
        <div className="skills">{skillGroups.map(s => <div key={s.title}><em>{s.title}</em><b>{s.head}</b><span>{s.items.join(', ')}</span></div>)}</div>
        <h3>정보</h3>
        <div className="info">{profile.info.map(([k, v, d]) => <div key={k}><em>{k}</em><b>{v}</b>{d && <span>{d}</span>}</div>)}</div>
      </Page>

      {/* 2. 경력과 활동 */}
      <Page n={2} label="Experience">
        <h3 className="first">경력과 활동</h3>
        <div className="exp">
          <div className="eh"><h4>{woowa.title} <a href={woowa.link}>학습 저장소</a></h4><span>{woowaResume.period}</span></div>
          <div className="meta">{woowa.role} | {woowaResume.headline}</div>
          <Bul xs={woowaResume.overview} />
          <Topics xs={woowaResume.details} />
        </div>
        {[baton, ta].map(e => (
          <div key={e.title} className="exp">
            <div className="eh"><h4>{e.title}</h4><span>{e.period}</span></div>
            <div className="meta">{e.role}</div>
            <Bul xs={e.desc} />
          </div>
        ))}
      </Page>

      {/* 3. SaveEats 개요: 무엇을, 얼마나, 어떻게 */}
      <Page n={3} label="Project | SaveEats">
        <ProjectHead p={SE} sub={SE.headline} />
        <p><b>{SE.overview}</b></p>
        <Stats xs={SE.metrics} />
        <p>{SE.description}</p>
        <h3>핵심</h3>
        <Bul xs={SE.highlights} />
        <div className="shots">{SE.shots.map(([k, c]) => <figure key={k}><img src={IMG[k]} alt="" /><figcaption>{c}</figcaption></figure>)}</div>
        <Chips xs={SE.tech} />
        <Links xs={SE.links.slice(0, 4)} />
      </Page>

      {/* 4. SaveEats 한눈에: 팀과 역할, 지표, 문제 발견과 변경, 기술 선택 이유 */}
      <Page n={4} label="Project | SaveEats | 한눈에">
        <ProjectHead p={SE} sub="팀, 지표, 문제와 변경, 기술 선택" />
        {SE.brief.map(([k, xs], i) => <div key={k} className="brief"><h3 className={i ? '' : 'first'}>{k}</h3><Bul xs={xs} /></div>)}
        <Links xs={SE.links.filter(([l]) => ['서비스', '팀 저장소', 'API', 'Web'].includes(l))} />
      </Page>

      {/* 5. SaveEats 목표와 시도, 아키텍처 */}
      <Page n={5} label="Project | SaveEats | 목표와 구조">
        <ProjectHead p={SE} sub="목표, 시도, 아키텍처" />
        <div className="g2">
          <div><h3 className="first">목표</h3><Bul xs={SE.goal} /></div>
          <div><h3 className="first">시도</h3><Bul xs={SE.attempt} /></div>
        </div>
        <h3>아키텍처</h3>
        <p className="muted">{diagrams[0].desc}</p>
        {diagrams[0].flows.map(f => <Flow key={f.label} f={f} />)}
        <h3>할인 판정 모델</h3>
        <p className="muted">{diagrams[1].desc}</p>
        {diagrams[1].flows.map(f => <Flow key={f.label} f={f} />)}
      </Page>

      {/* 6. SaveEats 결정의 근거 */}
      <Page n={6} label="Project | SaveEats | 결정의 근거">
        <ProjectHead p={SE} sub="결정의 근거" />
        <h3 className="first">상세</h3>
        <Topics xs={SE.details} />
      </Page>

      {/* 7 ~. SaveEats 트러블슈팅, 끝에 릴리즈 노트 */}
      {chunk(SE.troubleshooting, SE_TR).map((ts, i) => (
        <Page key={i} n={7 + i} label="Project | SaveEats | 트러블슈팅">
          <ProjectHead p={SE} sub={`트러블슈팅 ${SE.troubleshooting.length}건 (${i + 1}/${SE_TR.length})`} />
          <div className="trs">{ts.map(t => <Trouble key={t.issue} t={t} />)}</div>
          {i === SE_TR.length - 1 && <><h3>릴리즈 노트</h3>
            <div className="logs">{SE.logs.map(([d, t]) => <div key={d}><span>{d}</span>{t}</div>)}</div></>}
        </Page>
      ))}

      {/* Turbom 개요 */}
      <Page n={7 + SE_TR.length} label="Project | Turbom">
        <ProjectHead p={TB} sub={TB.headline} />
        <p><b>{TB.overview}</b></p>
        <Stats xs={TB.metrics} />
        <h3>핵심</h3>
        <Bul xs={TB.highlights} />
        <h3>도메인 모델</h3>
        {diagrams[2].flows.map(f => <Flow key={f.label} f={f} />)}
        <div className="g2">
          <div><h3 className="first">목표</h3><Bul xs={TB.goal} /></div>
          <div><h3 className="first">시도</h3><Bul xs={TB.attempt} /></div>
        </div>
      </Page>

      {chunk(TB.troubleshooting, TB_TR).map((ts, i) => (
        <Page key={i} n={8 + SE_TR.length + i} label="Project | Turbom | 트러블슈팅">
          <ProjectHead p={TB} sub={`트러블슈팅 ${TB.troubleshooting.length}건 (${i + 1}/${TB_TR.length})`} />
          <div className="trs">{ts.map(t => <Trouble key={t.issue} t={t} />)}</div>
        </Page>
      ))}

      {/* Turbom 결정의 근거, 수상과 이전 프로젝트 */}
      <Page n={TOTAL} label="Project | Turbom | 수상과 이전 프로젝트">
        <ProjectHead p={TB} sub="결정의 근거" />
        <div className="g2">{TB.details.map(d => <Det key={d[0]} d={d} />)}</div>
        {/* 칩이 장 바닥으로 밀리지 않게 감싼다 */}
        <div><Chips xs={TB.tech} /></div>
        <Links xs={TB.links} />
        <h3>수상</h3>
        <div className="awards">{awards.map(([d, name, sub, prize]) => <div key={name}><span>{d}</span><div><b>{name}</b><small>{sub}</small></div><strong>{prize}</strong></div>)}</div>
        <h3>이전 프로젝트</h3>
        <div className="g3">{olderProjects.map(o => (
          <div key={o.title} className="card"><h4>{o.title}</h4><div className="meta">{o.period} | {o.role}</div><p>{o.summary}</p><Bul xs={o.points} /><p className="muted">{o.tech.join(', ')}</p></div>
        ))}</div>
      </Page>
    </div>
  )
}

const CSS = `
@page { size: A4; margin: 0 }
html, body { background: #e9ecf1 }
.print { --c: #0B5CAD; --soft: #EDF3FA; --mute: #5b6472; color: #1b1f24; font-family: "Pretendard Variable", Pretendard, "Malgun Gothic", sans-serif; font-size: 12.5px; line-height: 1.55;
  word-break: keep-all; overflow-wrap: break-word; -webkit-print-color-adjust: exact; print-color-adjust: exact }
.print * { box-sizing: border-box; margin: 0 }
.bar { position: sticky; top: 0; z-index: 1; display: flex; gap: 16px; align-items: center; padding: 10px 20px; background: #fff; border-bottom: 1px solid #d5dae1; font-size: 13px }
.bar a { color: var(--c) } .bar span { color: var(--mute) }
.bar .save { font-weight: 700; color: #fff; background: var(--c); border-radius: 8px; padding: 8px 16px }
.page { width: 210mm; height: 297mm; margin: 24px auto; background: #fff; box-shadow: 0 2px 12px rgba(0,0,0,.12);
  padding: 11mm 14mm 9mm; display: flex; flex-direction: column; break-after: page; overflow: hidden }
.ph, .pf { display: flex; justify-content: space-between; font-size: 10px; color: var(--mute); flex-shrink: 0 }
.ph { border-bottom: 1px solid #e3e7ec; padding-bottom: 5px; margin-bottom: 14px; text-transform: uppercase; letter-spacing: .04em }
.pf { border-top: 1px solid #e3e7ec; padding-top: 5px; margin-top: 10px }
.body { flex: 1; min-height: 0; overflow: hidden; display: flex; flex-direction: column; gap: 8px }
.body.over { outline: 3px solid #e53935 }
h1 { font-size: 34px; font-weight: 800; letter-spacing: -.03em; line-height: 1.1 }
h2 { font-size: 24px; font-weight: 800; letter-spacing: -.02em; line-height: 1.2 }
h2 small { font-size: 14px; font-weight: 600; color: var(--mute); margin-left: 10px; letter-spacing: 0 }
h3 { font-size: 14px; font-weight: 800; color: var(--c); margin-top: 6px; padding-bottom: 3px; border-bottom: 1.5px solid var(--c) }
h3.first { margin-top: 0 }
h4 { font-size: 13.5px; font-weight: 700; line-height: 1.4 }
h1, h2, h3, h4, p, li { text-align: left } h1, h2, h3, h4 { text-wrap: balance } p, li { text-wrap: pretty }
b, strong { font-weight: 700 } .card b, li b, .tr b { color: var(--c) }
em { font-style: normal; font-weight: 700; color: var(--c); font-size: 11px }
small { display: block; font-size: 10.5px; color: var(--mute); font-weight: 500 }
code { font-family: ui-monospace, Consolas, "Pretendard Variable", monospace; font-size: .9em; background: #f0f2f5; padding: 0 3px; border-radius: 3px }
ul { padding-left: 16px; display: grid; gap: 3px } li::marker { color: var(--c) }
a { color: var(--c); text-decoration: none }
.muted, .meta { color: var(--mute) } .meta { font-size: 11.5px }
.hero { display: flex; gap: 20px; align-items: center }
.hero img { width: 96px; height: 96px; border-radius: 50%; object-fit: cover }
.role { font-size: 17px; font-weight: 600; color: var(--c); margin: 2px 0 8px }
.contact { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 12px }
.lead { font-size: 17px; font-weight: 700; line-height: 1.45; margin-top: 6px }
.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px }
.stat { background: var(--soft); border-radius: 10px; padding: 10px 12px }
.stat b { display: block; color: var(--c); font-size: 19px; font-weight: 800; letter-spacing: -.02em; white-space: nowrap; line-height: 1.2 }
.stat.svc { border: 1.5px solid var(--c); background: #fff }
.stat span { font-size: 10.5px; color: var(--mute); line-height: 1.35; display: block; margin-top: 2px }
.g2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 14px }
.g3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px 14px }
.card { border: 1px solid #e3e7ec; border-radius: 10px; padding: 9px 11px; display: flex; flex-direction: column; gap: 3px }
.card p { font-size: 11.5px; line-height: 1.5 }
.skills { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 14px }
.skills > div, .info > div { display: flex; flex-direction: column }
.skills b { font-size: 12.5px } .skills span { font-size: 11.5px; color: var(--mute) }
.info { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px 14px }
.info b { font-size: 12.5px } .info span { font-size: 11px; color: var(--mute) }
.exp { display: flex; flex-direction: column; gap: 3px }
.exp + .exp { margin-top: 4px }
.eh { display: flex; justify-content: space-between; align-items: baseline }
.eh span { font-size: 11.5px; color: var(--mute); white-space: nowrap }
.awards > div { display: grid; grid-template-columns: 64px 1fr auto; gap: 10px; align-items: center; padding: 5px 0; border-bottom: 1px solid #eef0f3 }
.awards span { color: var(--mute); font-size: 11.5px } .awards strong { color: var(--c); font-size: 14px; font-weight: 800 }
.phd { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px }
.tag { flex-shrink: 0; font-size: 11px; font-weight: 700; color: var(--c); background: var(--soft); border-radius: 999px; padding: 3px 10px }
.flow { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; font-size: 11.5px }
.flow > em { width: 34px }
.flow > span { border: 1px solid #d5dae1; border-radius: 8px; padding: 4px 9px; font-weight: 700; text-align: left }
.flow > span.key { border-color: var(--c); background: var(--soft) }
.flow > i { font-style: normal; color: var(--mute); text-align: center; line-height: 1.1 }
.flow > i small { font-size: 9.5px }
.shots { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 4px }
.shots figure { display: flex; flex-direction: column; gap: 3px; min-height: 0 }
.shots img { width: 100%; height: 150px; object-fit: cover; object-position: top; border: 1px solid #e3e7ec; border-radius: 8px }
.shots figcaption { font-size: 10px; color: var(--mute) }
.chips { display: flex; flex-wrap: wrap; gap: 4px; margin-top: auto }
.chips span { font-size: 10.5px; background: #f0f2f5; border-radius: 999px; padding: 2px 8px }
.topics { gap: 7px } .topics li b { margin-right: 4px }
.topics b a { color: var(--c) }
.card h4 a { color: inherit; text-decoration: underline; text-decoration-color: #b9c7d8; text-underline-offset: 2px }
.links { display: flex; flex-wrap: wrap; gap: 4px 16px; font-size: 11.5px; font-weight: 600 }
.links span { font-weight: 400; color: var(--mute) }
.brief ul { gap: 3px } .brief li { line-height: 1.5 }
.det .card p { font-size: 11.5px }
.trs { display: grid; gap: 10px }
.tr { border-left: 3px solid var(--c); padding: 2px 0 2px 12px; display: flex; flex-direction: column; gap: 3px }
.tr p { font-size: 11.5px; line-height: 1.5; display: grid; grid-template-columns: 40px 1fr } .tr p span { white-space: pre-line }
.logs > div { display: grid; grid-template-columns: 64px 1fr; gap: 10px; font-size: 11.5px; padding: 3px 0 }
.logs span { color: var(--mute) }
@media print {
  /* 마지막 장 뒤 빈 장 막기: 본문 기본 여백을 없애고, 장 높이에 1mm 여유를 두고, 마지막 장은 넘기지 않는다 */
  html, body { background: #fff; margin: 0; padding: 0 }
  .bar { display: none }
  .page { margin: 0; box-shadow: none; height: 296mm; break-inside: avoid }
  .page:last-of-type { break-after: auto }
  .body.over { outline: 0 }
}
`
