import { Fragment, useEffect, useState } from 'react'
import { profile, projects, woowa, skills, history } from './content.js'
import './style.css'

const PDF = './kimyunseo-portfolio.pdf' // scripts/pdf.mjs가 빌드 끝에 이 화면을 인쇄해 만든다

// **굵게**와 [글자](주소)만 살린다
const Rich = ({ t }) => t.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((p, i) =>
  p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong>
  : /^\[.+\]\(/.test(p) ? <A key={i} href={p.slice(p.indexOf('](') + 2, -1)}>{p.slice(1, p.indexOf(']('))}</A>
  : p)
// data-url은 제출용 PDF에서 주소를 글자로 보이는 데 쓴다(style.css의 @media print)
const A = ({ href, children }) => <a href={href} data-url={decodeURI(href).replace('https://', '')} target="_blank" rel="noopener">{children}</a>
const Text = ({ xs }) => xs.map(x => <p key={x}><Rich t={x} /></p>)
const Refs = ({ xs }) => xs && <p className="refs">{xs.map(([l, u]) => <A key={u} href={u}>{l}</A>)}</p>
const Parts = ({ xs }) => xs.map(([h, ps]) => <Fragment key={h}><h4>{h}</h4><Text xs={ps} /></Fragment>)

function Head({ p }) {
  return (
    <header className="head">
      <h2>{p.name}</h2>
      <p className="sum">{p.summary}</p>
      <ul className="meta">{p.meta.map(m => <li key={m}>{m}</li>)}</ul>
      <Refs xs={p.links} />
      <Text xs={p.intro} />
    </header>
  )
}

function Case({ c }) {
  return (
    <article className={c.flow ? 'case flow' : 'case'} id={c.id}>
      <div className="keep">
        <h3>{c.title}</h3>
        {c.figure && <p className="figure"><b>{c.figure[0]}</b><span>{c.figure[1]}</span></p>}
      </div>
      <Parts xs={c.parts} />
      {c.options && <><h4>검토한 방법</h4>
      <dl className="options">
        {c.options.map(([name, verdict, why]) => (
          <div key={name} className={verdict === '선택' ? 'chosen' : ''}>
            <dt><i>{verdict}</i>{name}</dt><dd>{why}</dd>
          </div>
        ))}
      </dl></>}
      <Parts xs={c.after} />
      {c.revisit && <aside className="revisit"><h4>{c.revisit[0]}</h4><p><Rich t={c.revisit[1]} /></p></aside>}
      <Refs xs={c.refs} />
    </article>
  )
}

const Note = ({ n }) => (
  <article className="note">
    <h3>{n.title}</h3>
    {n.figure && <p className="nfig">{n.figure}</p>}
    <Text xs={n.text} />
    <Refs xs={n.refs} />
  </article>
)

function Project({ p }) {
  return (
    <section id={p.id} className="sheet">
      <Head p={p} />
      <div className={`shots n${p.shots.length}`}>
        {p.shots.map(([src, cap]) => <figure key={src}><a href={src} target="_blank" rel="noopener"><img src={src} alt={`${p.name} 화면: ${cap}`} /></a><figcaption>{cap}</figcaption></figure>)}
      </div>
      <div className="flows">
        {p.flows.map(([label, nodes]) => (
          <div key={label}><h4>{label}</h4><ol>{nodes.map(([t, s]) => <li key={t}><b>{t}</b>{s && <small>{s}</small>}</li>)}</ol></div>
        ))}
      </div>
      <p className="tech"><b>기술</b> {p.tech}</p>
      {p.cases.map(c => <Case key={c.id} c={c} />)}
      <div className="notes">{p.notes.map(n => <Note key={n.title} n={n} />)}</div>
    </section>
  )
}

// 처음은 기기 설정을 따르고, 누르면 바꿔 기억한다
function Theme() {
  const [mode, setMode] = useState(() => localStorage.getItem('theme') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))
  useEffect(() => { document.documentElement.dataset.theme = mode }, [mode])
  const next = mode === 'dark' ? 'light' : 'dark'
  return <button type="button" onClick={() => { localStorage.setItem('theme', next); setMode(next) }}>{next === 'dark' ? '어두운 화면' : '밝은 화면'}</button>
}

const Nav = () => (
  <nav aria-label="목차">
    <a href="#top" className="me">{profile.name}</a>
    {projects.map(p => <div key={p.id}><a href={`#${p.id}`}>{p.name}</a>
      <ul>{p.cases.map(c => <li key={c.id}><a href={`#${c.id}`}>{c.title}</a></li>)}</ul></div>)}
    <a href={`#${woowa.id}`}>{woowa.name}</a>
    <a href="#history">기술과 이력</a>
    <Theme />
  </nav>
)

export default function App() {
  // 내용은 스크립트가 그리므로 #주소로 들어온 첫 이동은 직접 한다
  useEffect(() => { document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' }) }, [])
  return (
    <div className="layout" id="top">
      <Nav />
      <main>
        <section className="hero">
          <div className="who">
            <img src="img/profile.jpg" alt="김윤서 프로필 사진" />
            <p><b>{profile.name}</b>{profile.role}</p>
          </div>
          <h1>{profile.headline}</h1>
          <Text xs={profile.intro} />
          <p className="actions">
            <a className="pdf" href={PDF} download="김윤서_포트폴리오.pdf">PDF로 저장</a>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            {profile.links.map(([l, u]) => <A key={l} href={u}>{l}</A>)}
            <a className="paper" href="https://nn98.github.io/">nn98.github.io</a>
          </p>
          <dl className="stats">{profile.stats.map(([n, l]) => <div key={n}><dt>{n}</dt><dd>{l}</dd></div>)}</dl>
        </section>

        {projects.map(p => <Project key={p.id} p={p} />)}

        <section id={woowa.id} className="sheet">
          <Head p={woowa} />
          <div className="notes">{woowa.notes.map(n => <Note key={n.title} n={n} />)}</div>
        </section>

        <section id="history" className="sheet">
          <header className="head"><h2>기술과 이력</h2></header>
          <div className="row"><h3>기술</h3><dl>{skills.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
          {history.map(([k, xs]) => (
            <div key={k} className="row"><h3>{k}</h3>
              <dl>{xs.map(([d, t, s]) => <div key={d + t}><dt>{d}</dt><dd><b><Rich t={t} /></b>{s && <span>{s}</span>}</dd></div>)}</dl>
            </div>
          ))}
        </section>
      </main>
    </div>
  )
}
