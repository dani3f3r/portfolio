import { useEffect, useRef, useState } from 'react'

const ICON = {
  phone: 'M6 3h3l1.5 4.5-2 1.5a11 11 0 0 0 6 6l1.5-2L20.5 14.5V18a3 3 0 0 1-3 3A14.5 14.5 0 0 1 3 6a3 3 0 0 1 3-3z',
  gate: 'M12 3l8 3v6c0 4.5-3.3 7.8-8 9-4.7-1.2-8-4.5-8-9V6zM9 12l2 2 4-4',
  ai: 'M12 3v4M12 17v4M3 12h4M17 12h4M12 8.5l1.2 2.3 2.3 1.2-2.3 1.2L12 15.5l-1.2-2.3L8.5 12l2.3-1.2z',
  code: 'M8.5 7L4 12l4.5 5M15.5 7L20 12l-4.5 5',
  web: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  data: 'M4 6.5C4 4.6 7.6 3 12 3s8 1.6 8 3.5S16.4 10 12 10 4 8.4 4 6.5zM4 6.5v11C4 19.4 7.6 21 12 21s8-1.6 8-3.5v-11M4 12c0 1.9 3.6 3.5 8 3.5s8-1.6 8-3.5',
  screen: 'M4 5h16v11H4zM9 20h6M12 16v4',
  chat: 'M4 5h16v11H11l-4.5 4v-4H4z',
  branch: 'M4 12h5l5-6h6M9 12l5 6h6',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  sub: 'M4 4h7v7H4zM13 13h7v7h-7zM11 7.5h5.5V13',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.5 2',
  loop: 'M19 8a8 8 0 1 0 1 5M19.5 3.5V8H15',
}
const STEP = 950

// Lienzo de nodos: se ejecuta paso a paso o se explora pulsando cada nodo.
export default function Flow({ flow, t, autorun = true }) {
  const { nodes, edges, path } = flow
  const cols = Math.max(...nodes.map((x) => x.x))
  const [step, setStep] = useState(-1) // posición en path
  const [running, setRunning] = useState(false)
  const [picked, setPicked] = useState(path[0])
  const box = useRef(null)
  const done = useRef(false)

  useEffect(() => {
    if (!running) return
    const id = setTimeout(() => {
      if (step + 1 >= path.length) return setRunning(false)
      setStep(step + 1)
      setPicked(path[step + 1])
    }, step < 0 ? 150 : STEP)
    return () => clearTimeout(id)
  }, [running, step, path])

  // Se ejecuta una vez al llegar a él
  useEffect(() => {
    // En pantallas pequeñas no: el texto de cada paso movería la página sola
    if (!autorun || !window.matchMedia('(min-width: 60rem) and (prefers-reduced-motion: no-preference)').matches) return
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || done.current) return
      done.current = true
      setRunning(true)
    }, { threshold: 0.55 })
    io.observe(box.current)
    return () => io.disconnect()
  }, [autorun])

  const run = () => {
    done.current = true
    if (running) return setRunning(false)
    if (step >= path.length - 1 || step < 0) { setStep(-1); setPicked(path[0]) }
    setRunning(true)
  }
  const choose = (i) => {
    done.current = true
    setRunning(false)
    setPicked(i)
  }

  const order = (i) => path.indexOf(i)
  const lit = (i) => order(i) >= 0 && order(i) <= step
  const X = (x) => ((x + 0.5) / (cols + 1)) * 1000
  const Y = (y) => 45 + y * 120
  const now = nodes[picked]

  return (
    <div className="flow" ref={box}>
      <div className="canvas" style={{ '--cols': cols + 1 }}>
        <svg viewBox="0 0 1000 360" preserveAspectRatio="none" aria-hidden="true">
          {edges.map(([a, b, dashed]) => {
            const [A, B] = [nodes[a], nodes[b]]
            const on = !dashed && lit(a) && lit(b) && order(b) > order(a)
            const [x1, y1, x2, y2] = [X(A.x), Y(A.y), X(B.x), Y(B.y)]
            const m = (x1 + x2) / 2
            return <path key={`${a}-${b}`} className={`${on ? 'on' : ''} ${dashed ? 'dash' : ''}`} d={`M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`} />
          })}
        </svg>
        <ol>
          {nodes.map((x, i) => (
            <li key={i} style={{ left: `${X(x.x) / 10}%`, top: `${Y(x.y) / 3.6}%` }}>
              <button type="button" className={`node ${lit(i) ? 'lit' : ''}`} aria-pressed={picked === i} onClick={() => choose(i)}>
                <span className="ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICON[x.kind]} /></svg></span>
                <span className="nm">{x.name}<small>{x.type}</small></span>
              </button>
              {picked === i && <p className="inline">{x.text}</p>}
            </li>
          ))}
        </ol>
      </div>
      <div className="info">
        <button type="button" className="btn run" onClick={run}>{running ? t.stop : t.run}</button>
        <div className="txt"><strong>{now.name}</strong> <span className="quiet">{now.type}</span><p>{now.text}</p></div>
      </div>
    </div>
  )
}
