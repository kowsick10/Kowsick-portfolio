import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Bot, Minus } from 'lucide-react'
import useActiveSection from '../hooks/useActiveSection'
import { POSES, REACTIONS, TIPS, poseFor } from '../robotStates'
import './robot.css'

const Robot3D = lazy(() => import('./Robot3D'))

const SECTION_IDS = ['home', 'about', 'experience', 'projects', 'research', 'skills', 'coding', 'achievements', 'certifications', 'contact']
const STORAGE_KEY = 'robot-minimised'

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch { return false }
}

const readAccent = () => {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--aqua').trim().split(/\s+/)
  return raw.length === 3 ? `rgb(${raw.join(',')})` : 'rgb(34,211,238)'
}

class Boundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

const readMin = () => {
  try { return localStorage.getItem(STORAGE_KEY) === '1' } catch { return false }
}
const writeMin = (v) => {
  try { localStorage.setItem(STORAGE_KEY, v ? '1' : '0') } catch { /* storage unavailable */ }
}

function Eyes({ kind }) {
  switch (kind) {
    case 'happy':
      return (
        <g className="robot-eyes" fill="none" stroke="#22D3EE" strokeWidth="4" strokeLinecap="round" filter="url(#robot-glow)">
          <path d="M67 71 Q78 57 89 71" />
          <path d="M111 71 Q122 57 133 71" />
        </g>
      )
    case 'think':
      return (
        <g className="robot-eyes robot-eyes--think" fill="none" stroke="#22D3EE" strokeWidth="3.5" filter="url(#robot-glow)">
          <circle cx="82" cy="62" r="9" />
          <circle cx="126" cy="62" r="9" />
          <circle cx="86" cy="59" r="2.5" fill="#22D3EE" stroke="none" />
          <circle cx="130" cy="59" r="2.5" fill="#22D3EE" stroke="none" />
        </g>
      )
    case 'power':
      return (
        <g className="robot-eyes robot-eyes--power" fill="#A5F3FC" filter="url(#robot-glow)">
          <rect x="65" y="61" width="26" height="9" rx="4.5" />
          <rect x="109" y="61" width="26" height="9" rx="4.5" />
        </g>
      )
    case 'star': {
      const star = 'M0 -11 L3.2 -3.4 L11 -3.4 L4.8 1.6 L7 9.6 L0 5 L-7 9.6 L-4.8 1.6 L-11 -3.4 L-3.2 -3.4 Z'
      return (
        <g className="robot-eyes" fill="#FDE047" filter="url(#robot-glow)">
          <path d={star} transform="translate(78 66)" />
          <path d={star} transform="translate(122 66)" />
        </g>
      )
    }
    default:
      return (
        <g className="robot-eyes robot-eyes--open" fill="none" stroke="#22D3EE" strokeWidth="3.5" filter="url(#robot-glow)">
          <circle cx="78" cy="66" r="11" />
          <circle cx="122" cy="66" r="11" />
          <circle cx="75" cy="63" r="2.2" fill="#A5F3FC" stroke="none" />
          <circle cx="119" cy="63" r="2.2" fill="#A5F3FC" stroke="none" />
        </g>
      )
  }
}

function Mouth({ kind }) {
  if (kind === 'flat') {
    return <path d="M92 85 H108" fill="none" stroke="#22D3EE" strokeWidth="3.5" strokeLinecap="round" filter="url(#robot-glow)" />
  }
  if (kind === 'open') {
    return <path d="M88 80 Q100 99 112 80 Z" fill="#22D3EE" stroke="#22D3EE" strokeWidth="2" strokeLinejoin="round" filter="url(#robot-glow)" />
  }
  return <path d="M89 81 Q100 93 111 81" fill="none" stroke="#22D3EE" strokeWidth="3.5" strokeLinecap="round" filter="url(#robot-glow)" />
}

function Hand({ x, y }) {
  return (
    <g className="robot-hand" filter="url(#robot-glow)">
      <circle cx={x} cy={y} r="11" fill="#0891B2" opacity="0.35" />
      {[[-5, -5], [5, -5], [-5, 5], [5, 5]].map(([dx, dy]) => (
        <circle key={`${dx}${dy}`} cx={x + dx} cy={y + dy} r="3.6" fill="#67E8F9" />
      ))}
    </g>
  )
}

function Leg({ x, y, rot, h = 50, badge, cls = '', dark }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <g className={`robot-leg ${cls}`}>
        <rect x="-13" y="0" width="26" height={h} rx="12" fill={dark ? '#C2410C' : '#F97316'} />
        <rect x="-13" y={h - 12} width="26" height="12" rx="6" fill={dark ? '#9A3412' : '#EA580C'} />
        <circle cx="0" cy={h} r="4" fill="#2A3447" />
        {badge && (
          <g transform="translate(0 6)">
            <path d="M-8 0 h16 v11 l-8 9 l-8 -9 z" fill="#fff" />
            <text x="0" y="12" textAnchor="middle" fontSize="11" fontWeight="800" fill="#DC2626" fontFamily="Inter, sans-serif">H</text>
          </g>
        )}
      </g>
    </g>
  )
}

function Robot({ pose, svgRef }) {
  const p = POSES[pose]
  return (
    <svg
      ref={svgRef}
      className="robot"
      data-pose={pose}
      data-wave={p.wave || ''}
      viewBox="0 0 200 224"
      width="100%"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <filter id="robot-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.4" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <linearGradient id="robot-orange" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FB923C" />
          <stop offset="1" stopColor="#EA580C" />
        </linearGradient>
      </defs>

      <ellipse className="robot-shadow" cx="100" cy="214" rx="54" ry="6" fill="#000" opacity="0.28" />

      <g className="robot-aura-wrap">
        <circle className="robot-aura" cx="100" cy="118" r="78" fill="none" stroke="#22D3EE" strokeWidth="2" strokeDasharray="4 8" />
      </g>

      <g className="robot-figure">
        {/* legs */}
        <Leg x={90} y={158} rot={0} h={44} dark cls="robot-leg--c" />
        <Leg x={110} y={158} rot={0} h={44} dark cls="robot-leg--d" />
        <Leg x={52} y={146} rot={26} dark cls="robot-leg--b" />
        <Leg x={148} y={146} rot={-26} dark cls="robot-leg--c" />
        <Leg x={76} y={158} rot={8} badge cls="robot-leg--a" />
        <Leg x={124} y={158} rot={-8} badge cls="robot-leg--b" />

        {/* body */}
        <g className="robot-torso">
          <rect x="72" y="104" width="56" height="54" rx="14" fill="#2A3447" />
          <rect x="64" y="141" width="72" height="17" rx="8.5" fill="url(#robot-orange)" />
          <circle className="robot-chest" cx="100" cy="124" r="10.5" fill="#1F2937" stroke="#DC2626" strokeWidth="2" />
          <circle cx="100" cy="124" r="7.4" fill="#DC2626" />
          <text x="100" y="127.4" textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff" fontFamily="Inter, sans-serif">R</text>
        </g>

        {/* head */}
        <g className="robot-head">
          <rect x="86" y="104" width="28" height="14" rx="5" fill="#2A3447" />
          <g>
            <circle cx="42" cy="72" r="16" fill="url(#robot-orange)" />
            <circle cx="42" cy="72" r="10" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="38 30" strokeLinecap="round" />
            <circle cx="158" cy="72" r="16" fill="url(#robot-orange)" />
            <circle cx="158" cy="72" r="10" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="38 30" strokeLinecap="round" transform="rotate(180 158 72)" />
          </g>
          <rect x="44" y="30" width="112" height="84" rx="38" fill="url(#robot-orange)" />
          <path d="M66 36 Q100 26 134 36" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
          <rect x="54" y="42" width="92" height="58" rx="26" fill="#05080D" />
          <g className="robot-face">
            <Eyes kind={p.eyes} />
            <Mouth kind={p.mouth} />
          </g>
        </g>

        {/* arms: pivot at the shoulder */}
        <g className="robot-arm robot-arm--l">
          <line x1="68" y1="122" x2="42" y2="141" stroke="#2A3447" strokeWidth="15" strokeLinecap="round" />
          <line x1="60" y1="127" x2="54" y2="131" stroke="#F97316" strokeWidth="15" strokeLinecap="round" />
          <Hand x={29} y={149} />
        </g>
        <g className="robot-arm robot-arm--r">
          <line x1="132" y1="122" x2="158" y2="141" stroke="#2A3447" strokeWidth="15" strokeLinecap="round" />
          <line x1="140" y1="127" x2="146" y2="131" stroke="#F97316" strokeWidth="15" strokeLinecap="round" />
          <Hand x={171} y={149} />
        </g>

        {p.heart && (
          <g transform="translate(160 24)" key="heart">
            <path
              className="robot-heart"
              d="M0 4 C-10 -4 -8 -12 -2 -12 C1 -12 0 -9 0 -9 C0 -9 -1 -12 2 -12 C8 -12 10 -4 0 4 Z"
              fill="#F43F5E"
            />
          </g>
        )}
        {p.confetti && (
          <g className="robot-confetti" key={`c-${pose}`}>
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i / 12) * Math.PI * 2
              const colours = ['#22D3EE', '#FDE047', '#F472B6', '#34D399', '#A78BFA']
              return (
                <g key={i} transform="translate(100 60)">
                  <rect
                    x="-3" y="-3" width="6" height="6" rx="1.5"
                    fill={colours[i % colours.length]}
                    style={{ '--dx': `${Math.cos(a) * 78}px`, '--dy': `${Math.sin(a) * 58 - 14}px`, '--rot': `${i * 47}deg` }}
                  />
                </g>
              )
            })}
          </g>
        )}
      </g>
    </svg>
  )
}

export default function RobotMascot() {
  const active = useActiveSection(SECTION_IDS)
  const [override, setOverride] = useState(null) // { pose, text }
  const [minimised, setMinimised] = useState(readMin)
  const svgRef = useRef(null)
  const ptr = useRef({ x: 0, y: 0 })
  const [accent, setAccent] = useState(readAccent)
  const [spin, setSpin] = useState(0)
  const [use3d] = useState(() => hasWebGL() && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const timer = useRef(0)
  const tipIndex = useRef(0)

  const pose = override?.pose ?? poseFor(active)
  const text = override?.text ?? POSES[pose].say

  const react = useCallback((next, say, ms = 3200) => {
    clearTimeout(timer.current)
    setOverride({ pose: next, text: say ?? POSES[next].say })
    timer.current = setTimeout(() => setOverride(null), ms)
  }, [])

  // Nav / hash links make the robot react immediately, before the scroll lands.
  useEffect(() => {
    const onClick = (e) => {
      const link = e.target.closest?.('a[href^="#"]')
      const id = link?.getAttribute('href')?.slice(1)
      if (id && document.getElementById(id)) react(poseFor(id), undefined, 3500)
    }
    document.addEventListener('click', onClick)
    return () => { document.removeEventListener('click', onClick); clearTimeout(timer.current) }
  }, [react])

  // Theme orb: recolour the glow and celebrate when the colour theme changes.
  useEffect(() => {
    const root = document.documentElement
    let prev = root.dataset.colorTheme
    const observer = new MutationObserver(() => {
      setAccent(readAccent())
      const cur = root.dataset.colorTheme
      if (cur !== prev) {
        prev = cur
        react('theme', undefined, 3200)
        setSpin((n) => n + 1)
      }
    })
    observer.observe(root, { attributes: true, attributeFilter: ['data-color-theme', 'class'] })
    return () => observer.disconnect()
  }, [react])

  // Eyes / head follow the cursor.
  useEffect(() => {
    if (minimised || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    let frame = 0
    const onMove = (e) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const el = svgRef.current ?? document.querySelector('.robot-stage')
        if (!el) return
        const r = el.getBoundingClientRect()
        ptr.current.x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.45)))
        ptr.current.y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 3)) / (window.innerHeight * 0.45)))
        if (!svgRef.current) return
        const clamp = (v) => Math.max(-3.5, Math.min(3.5, v))
        el.style.setProperty('--ex', `${clamp(((e.clientX - (r.left + r.width / 2)) / window.innerWidth) * 12)}px`)
        el.style.setProperty('--ey', `${clamp(((e.clientY - (r.top + r.height / 3)) / window.innerHeight) * 10)}px`)
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => { window.removeEventListener('pointermove', onMove); cancelAnimationFrame(frame) }
  }, [minimised])

  const poke = () => {
    const options = REACTIONS.filter((r) => r !== pose)
    const next = options[Math.floor(Math.random() * options.length)]
    const tip = TIPS[tipIndex.current++ % TIPS.length]
    react(next, tip, 3600)
    if (next === 'projects' || next === 'skills') setSpin((n) => n + 1)
  }

  const setMin = (v) => { setMinimised(v); writeMin(v) }

  const svgButton = (
    <button type="button" className="robot-hit" onClick={poke} aria-label="Poke the robot assistant for a reaction">
      <Robot pose={pose} svgRef={svgRef} />
    </button>
  )

  if (minimised) {
    return (
      <button type="button" className="robot-fab" onClick={() => setMin(false)} aria-label="Show robot assistant">
        <Bot className="h-5 w-5" aria-hidden="true" />
      </button>
    )
  }

  return (
    <div className="robot-widget">
      <p className="robot-bubble" role="status" aria-live="polite" key={text}>
        <span aria-hidden="true">&gt; </span>{text}
      </p>
      <div className="robot-stage">
        <button type="button" className="robot-hide" onClick={() => setMin(true)} aria-label="Hide robot assistant">
          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        {use3d ? (
          <Boundary fallback={svgButton}>
            <Suspense fallback={svgButton}>
              <Robot3D pose={pose} accent={accent} ptr={ptr} spinKey={spin} onPoke={poke} />
            </Suspense>
          </Boundary>
        ) : svgButton}
      </div>
      {use3d && <p className="robot-caption" aria-hidden="true">drag to spin</p>}
    </div>
  )
}
