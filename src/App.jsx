import { useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import content from './content.js'
import flows from './flows.js'
import Call from './Call.jsx'
import Flow from './Flow.jsx'
import Segmented from './Segmented.jsx'

const BASE = import.meta.env.BASE_URL
const DEMO = `${BASE}demo-bookybot/hoy.html`
const CV = { es: `${BASE}docs/cv-daniel-fernandez-es.pdf`, en: `${BASE}docs/cv-daniel-fernandez-en.pdf` }
const LINKEDIN = 'https://www.linkedin.com/in/daniel-fern%C3%A1ndez-n%C3%BA%C3%B1ez'
const GITHUB = 'https://github.com/dani3f3r'
const EMAIL = 'danifernandezjs@gmail.com'
// Troceado para que no lo recojan los robots que leen el código de la página
const PHONE = ['+34', '640', '674', '393']
const LANGS = ['es', 'en']

function initialLang() {
  const q = new URLSearchParams(window.location.search).get('lang')
  if (LANGS.includes(q)) return q
  try {
    const saved = localStorage.getItem('lang')
    if (LANGS.includes(saved)) return saved
  } catch { /* sin almacenamiento */ }
  return navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en'
}

function Phone({ label }) {
  const [open, setOpen] = useState(false)
  return open
    ? <a className="btn" href={`tel:${PHONE.join('')}`} data-goatcounter-click="llamar-a-daniel">{PHONE.join(' ')}</a>
    : <button type="button" className="btn" onClick={() => setOpen(true)} data-goatcounter-click="ver-telefono">{label}</button>
}

const Out = ({ href, children, note, className, track }) => (
  <a href={href} target="_blank" rel="noreferrer" className={className} data-goatcounter-click={track}>{children}<span className="sr"> {note}</span></a>
)

// Un solo proyecto, un solo bloque: las pestañas evitan que ocupe media página
function BookyBot({ t, lang }) {
  const b = t.booky
  const [tab, setTab] = useState(0)
  const shot = ['llamadas', 'estadisticas'][tab]
  return (
    <article className="feature">
      <header>
        <div><h3>{b.title}</h3><p className="what">{b.sub}</p><span className="tag">{b.state}</span></div>
        <p>{b.intro}</p>
      </header>
      <Segmented label={b.tabsLabel} options={b.tabs} value={tab} onChange={setTab} />
      <p className="say">{b.notes[tab]}</p>
      {shot && (
        <>
          <div className="stage">
            <AnimatePresence initial={false}>
              <motion.div key={shot} className="pair" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.28 }}>
                <img className="desk" src={`${BASE}shots/${shot}.webp`} width="1800" height="1125" alt={`${b.alt[0]}: ${b.tabs[tab]}`} loading="lazy" />
                <img className="phone" src={`${BASE}shots/${shot}-movil.webp`} width="600" height="1298" alt={`${b.alt[1]}: ${b.tabs[tab]}`} loading="lazy" />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="actions"><Out className="btn primary" href={DEMO} note={t.newTab} track="demo-bookybot">{b.demo}</Out><span className="quiet">{b.demoNote}</span></div>
        </>
      )}
      {tab === 2 && <Call c={t.call} lang={lang} />}
    </article>
  )
}

const FIRST = 6
// Tarjetas filtrables: en «Todos» se ven las primeras y el resto con «Ver más»
function Projects({ w }) {
  const [cat, setCat] = useState('all')
  const [open, setOpen] = useState(false)
  const list = cat === 'all' ? w.items : w.items.filter((c) => c.cat === cat)
  const shown = cat === 'all' && !open ? list.slice(0, FIRST) : list
  return (
    <>
      <div className="chips" role="group" aria-label={w.count}>
        {w.cats.map(([id, name]) => (
          <button key={id} type="button" aria-pressed={cat === id} onClick={() => { setCat(id); setOpen(false) }}>
            {name}{id !== 'all' && <span className="n">{w.items.filter((c) => c.cat === id).length}</span>}
          </button>
        ))}
      </div>
      <ul className="cases" id="cases">
        {shown.map((c, i) => (
          <motion.li key={c.title} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: Math.min(i, 8) * 0.03 }}>
            <p className="kind">{c.kind}</p>
            <h4>{c.title}</h4>
            <p className="for">{c.for}{c.state && <span className="tag">{c.state}</span>}</p>
            <p>{c.text}</p>
            {c.detail && <p className="detail">{c.detail}</p>}
            <p className="stack">{c.stack}</p>
          </motion.li>
        ))}
      </ul>
      <div className="more">
        {cat === 'all' && list.length > FIRST && (
          <button type="button" className="btn" aria-expanded={open} aria-controls="cases" onClick={() => setOpen(!open)} data-goatcounter-click="ver-mas-proyectos">
            {open ? w.less : `${w.more} (${list.length - FIRST})`}
          </button>
        )}
        <p className="quiet">{w.end}</p>
      </div>
    </>
  )
}

export default function App() {
  const [lang, setLang] = useState(initialLang)
  const [wf, setWf] = useState(0)
  const t = content[lang]
  const f = flows[lang]

  useEffect(() => { document.documentElement.lang = lang }, [lang])
  const pick = (i) => {
    setLang(LANGS[i])
    try { localStorage.setItem('lang', LANGS[i]) } catch { /* sin almacenamiento */ }
  }

  return (
    <MotionConfig reducedMotion="user">
      <header className="nav">
        <div className="wrap">
          <a className="brand" href="#top">Daniel Fernández</a>
          <nav>{t.nav.map(([id, name]) => <a key={id} href={`#${id}`}>{name}</a>)}</nav>
          <Segmented className="lang" label="Idioma / Language" options={['ES', 'EN']} value={LANGS.indexOf(lang)} onChange={pick} />
        </div>
      </header>

      <main id="top">
        <section className="hero wrap">
          <div>
            <p className="role">{t.hero.role}</p>
            <h1><span>{t.hero.title[0]}</span> {t.hero.title[1]}</h1>
            <p className="lede">{t.hero.sub}</p>
            <div className="actions">
              <a className="btn primary" href="#n8n">{t.hero.cta}</a>
              <a className="btn" href={CV[lang]} download data-goatcounter-click={`cv-${lang}`}>{t.hero.cv}</a>
            </div>
          </div>
          <figure>
            <img src={`${BASE}assets/daniel.webp`} width="880" height="1100" alt={t.hero.alt} />
            <figcaption>{t.hero.now}</figcaption>
          </figure>
        </section>

        <section id="n8n" className="wrap block">
          <p className="role">n8n</p>
          <h2>{t.n8n.title}</h2>
          <p className="lede">{t.n8n.intro}</p>
          <div className="bar"><Segmented label={t.n8n.pick} options={f.n8n.map((x) => x.name)} value={wf} onChange={setWf} /></div>
          <p className="say">{f.n8n[wf].about}</p>
          <div className="hard"><h3>{t.n8n.hard}</h3><ul>{f.n8n[wf].hard.map((h) => <li key={h}>{h}</li>)}</ul></div>
          <Flow key={`${lang}${wf}`} flow={f.n8n[wf]} t={t.flow} />
          <h3 className="sub">{t.n8n.moreTitle}</h3>
          <ul className="procs">{t.n8n.moreList.map(([n, d]) => <li key={n}><strong>{n}</strong><p>{d}</p></li>)}</ul>
          <h3 className="sub">{t.n8n.rulesTitle}</h3>
          <ul className="rules">{t.n8n.rules.map(([n, d]) => <li key={n}><strong>{n}</strong><p>{d}</p></li>)}</ul>
        </section>

        <section id="work" className="wrap block">
          <h2>{t.work.title}</h2>
          <p className="lede">{t.work.intro}</p>
          <BookyBot t={t} lang={lang} />
          <h3 className="sub">{t.work.otherTitle}</h3>
          <Projects w={t.work} />
        </section>

        <section id="method" className="method">
          <div className="wrap">
            <h2>{t.method.title}</h2>
            <p className="lede">{t.method.intro}</p>
            <ol className="steps">
              {t.method.steps.map(([n, d, x]) => <li key={n}><h3>{n}</h3><p>{d}</p><div className="proof"><strong>{t.method.practice}</strong><p>{x}</p></div></li>)}
            </ol>
            <h3 className="sub">{t.method.bugsTitle}</h3>
            <div className="bugs">{t.method.bugs.map(([n, d]) => <div key={n}><h4>{n}</h4><p>{d}</p></div>)}</div>
          </div>
        </section>

        <section id="path" className="wrap block">
          <h2>{t.path.title}</h2>
          <p className="lede">{t.path.text}</p>
          <div className="about">
            <div className="uni"><p className="role">{t.path.uni[0]}</p><h3>{t.path.uni[1]}</h3><p>{t.path.uni[2]}</p></div>
            <div>
              <ul className="rows">{t.path.jobs.map(([d, r, w, x]) => <li key={r}><span>{d}</span><div><strong>{r}</strong> · {w}<p>{x}</p></div></li>)}</ul>
              <p className="quiet">{t.path.edu}</p>
            </div>
          </div>
          <h3 className="sub">{t.path.skillsTitle}</h3>
          <dl className="skills">{t.path.skills.map(([n, d]) => <div key={n}><dt>{n}</dt><dd>{d}</dd></div>)}</dl>
        </section>

        <section id="contact" className="contact">
          <div className="wrap">
            <h2>{t.contact.title}</h2>
            <p className="lede">{t.contact.sub}</p>
            <div className="actions">
              <a className="btn primary" href={`mailto:${EMAIL}`} data-goatcounter-click="correo">{t.contact.email}</a>
              <Phone label={t.contact.phone} />
            </div>
            <p className="links">
              <a href={`mailto:${EMAIL}`} data-goatcounter-click="correo">{EMAIL}</a>
              <Out href={LINKEDIN} note={t.newTab} track="linkedin">LinkedIn</Out>
              <Out href={GITHUB} note={t.newTab} track="github">GitHub</Out>
              <a href={CV.es} download data-goatcounter-click="cv-es">{t.contact.cvEs}</a>
              <a href={CV.en} download data-goatcounter-click="cv-en">{t.contact.cvEn}</a>
            </p>
            <p className="quiet">{t.contact.github}</p>
          </div>
        </section>
      </main>
    </MotionConfig>
  )
}
