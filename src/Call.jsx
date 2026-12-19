import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from 'framer-motion'
import calls from './calls.js'
import timings from './timings.json'
import Segmented from './Segmented.jsx'

const BARS = 96
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const clock = (s) => `0:${String(Math.floor(s)).padStart(2, '0')}`

function build(lang, i) {
  const { length, events } = timings[lang][i]
  const list = calls[lang][i].events.map(([who, text], k) => ({ who, text, t: events[k][0], d: events[k][1] }))
  const bars = Array.from({ length: BARS }, (_, k) => {
    const t = ((k + 0.5) / BARS) * length
    const e = list.find((x) => t >= x.t && t < x.t + x.d)
    const noise = Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1
    if (!e) return { h: 6, who: 'none' }
    return { h: e.who === 'system' || e.who === 'warn' ? 10 : 28 + noise * 70, who: e.who }
  })
  return { length, events: list, bars }
}

// Número de demo de BookyBot: contesta el agente
const DEMO_TEL = '+34911330729'
const DEMO_TEXT = { es: '911 33 07 29', en: '+34 911 33 07 29' }

export default function Call({ c, lang }) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [fresh, setFresh] = useState(true) // sin empezar: se lee la conversación entera
  const [second, setSecond] = useState(0)
  const reduced = useReducedMotion()
  const { length, events, bars } = useMemo(() => build(lang, index), [lang, index])

  const anim = useRef(null)
  const track = useRef(null)
  const drag = useRef(null)
  const time = useMotionValue(0)
  const progress = useTransform(time, (t) => `${(clamp(t, 0, length) / length) * 100}%`)
  const clip = useTransform(time, (t) => `inset(0 ${100 - (clamp(t, 0, length) / length) * 100}% 0 0)`)
  useMotionValueEvent(time, 'change', (t) => setSecond(Math.floor(clamp(t, 0, length) * 10) / 10))

  const stop = useCallback(() => {
    anim.current?.stop()
    setPlaying(false)
  }, [])
  const reset = useCallback(() => {
    stop()
    setFresh(true)
    time.set(0)
  }, [stop, time])
  useEffect(() => reset, [lang, reset])

  const play = () => {
    anim.current?.stop()
    const from = time.get() >= length - 0.2 ? 0 : time.get()
    time.set(from)
    setFresh(false)
    setPlaying(true)
    anim.current = animate(time, length, { duration: length - from, ease: 'linear', onComplete: () => setPlaying(false) })
  }
  const at = (x) => {
    const r = track.current.getBoundingClientRect()
    return ((x - r.left) / r.width) * length
  }
  const down = (e) => {
    if (e.button > 0) return
    const was = playing
    stop()
    setFresh(false)
    track.current.setPointerCapture(e.pointerId)
    const t = time.get()
    const r = track.current.getBoundingClientRect()
    const near = Math.abs((t / length) * r.width - (e.clientX - r.left)) < 22
    drag.current = { was, offset: near ? t - at(e.clientX) : 0, log: [] }
    move(e)
  }
  const move = (e) => {
    if (!drag.current) return
    const t = clamp(at(e.clientX) + drag.current.offset, 0, length)
    time.set(t)
    drag.current.log = [...drag.current.log, { t, ms: e.timeStamp }].slice(-5)
  }
  const up = (e) => {
    if (!drag.current) return
    const { log, was } = drag.current
    drag.current = null
    const [a, b] = [log[0], log[log.length - 1]]
    const v = e.timeStamp - b.ms < 60 && b.ms > a.ms ? ((b.t - a.t) / (b.ms - a.ms)) * 1000 : 0
    const end = () => { if (was) play() }
    if (reduced || Math.abs(v) < 4) return end()
    // El impulso sigue hacia donde iba el gesto
    anim.current = animate(time, clamp(b.t + (v / 1000) * 99, 0, length), { type: 'spring', bounce: 0, duration: 0.5, velocity: v, onComplete: end })
  }
  const key = (e) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key]
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? length : step ? time.get() + step : null
    if (to === null) return
    e.preventDefault()
    stop()
    setFresh(false)
    time.set(clamp(to, 0, length))
  }

  const current = events.filter((e) => e.t <= second + 0.05).length - 1

  return (
    <div className="call">
      <div className="call-top">
        <div className="dial">
          <a className="btn primary" href={`tel:${DEMO_TEL}`} data-goatcounter-click="llamar-a-la-demo">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3h2.5c.5 0 .9.3 1 .8l.8 3.2c.1.4 0 .8-.3 1L8.9 9.7a13 13 0 0 0 5.4 5.4l1.7-1.7c.3-.3.7-.4 1-.3l3.2.8c.5.1.8.5.8 1v2.5c0 1.4-1.2 2.6-2.6 2.6C10.5 20 4 13.5 4 5.6 4 4.2 5.2 3 6.6 3z" /></svg>
            {c.dial} {DEMO_TEXT[lang]}
          </a>
          <span className="quiet">{c.dialNote}</span>
        </div>
      </div>
      <div className="sim">
        <h4>{c.sim}</h4>
        <Segmented label={c.label} options={calls[lang].map((s) => s.name)} value={index} onChange={(i) => { reset(); setIndex(i) }} />
      </div>
      <div className="player">
        <button type="button" className="play" onClick={playing ? stop : play} aria-label={playing ? c.pause : c.play}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5.2v13.6c0 .8.9 1.3 1.6.8l10-6.8c.6-.4.6-1.2 0-1.6l-10-6.8c-.7-.5-1.6 0-1.6.8z" />}</svg>
        </button>
        <div
          ref={track} className="wave" role="slider" tabIndex={0} aria-label={c.slider}
          aria-valuemin={0} aria-valuemax={Math.floor(length)} aria-valuenow={Math.floor(second)} aria-valuetext={`${clock(second)} / ${clock(length)}`}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}
        >
          <div className="bars" aria-hidden="true">{bars.map((b, i) => <i key={i} style={{ height: `${b.h}%` }} />)}</div>
          <motion.div className="bars on" aria-hidden="true" style={{ clipPath: clip }}>{bars.map((b, i) => <i key={i} className={b.who} style={{ height: `${b.h}%` }} />)}</motion.div>
          <motion.div className="head" style={{ left: progress }} />
        </div>
        <span className="time">{clock(fresh ? length : second)}</span>
      </div>
      <div className="cols-head" aria-hidden="true"><span>{c.heard}</span><span>{c.behind}</span></div>
      <ol className="events">
        {events.map((e, i) => (
          <li key={`${index}-${i}`} className={`ev ${e.who} ${fresh || i <= current ? 'in' : ''}`}>
            <time>{clock(e.t)}</time>
            <p>{(e.who === 'agent' || e.who === 'caller') && <b>{c[e.who]}</b>}{e.text}</p>
          </li>
        ))}
      </ol>
      <p className="quiet hint">{c.hint}</p>
    </div>
  )
}
