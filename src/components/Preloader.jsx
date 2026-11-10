import { useEffect, useState } from 'react'
import { animate, motion, useReducedMotion } from 'framer-motion'
import { profile } from '../data'

const GREETINGS = ['Hello', 'Vanakkam', 'Hola', 'Bonjour', 'Namaste', 'Hello']
const COUNT_SECONDS = 2.5
const ease = [0.76, 0, 0.24, 1]

export const PRELOADER_MS = 3700

export default function Preloader() {
  const reduce = useReducedMotion()
  const [count, setCount] = useState(0)
  const [word, setWord] = useState(0)
  const [first, last] = profile.name.toUpperCase().split(' ')

  useEffect(() => {
    const c = animate(0, 100, {
      duration: reduce ? 0.4 : COUNT_SECONDS,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => setCount(Math.round(v)),
    })
    return () => c.stop()
  }, [reduce])

  useEffect(() => {
    if (reduce) return undefined
    const id = setInterval(() => setWord((w) => Math.min(w + 1, GREETINGS.length - 1)), 330)
    return () => clearInterval(id)
  }, [reduce])

  const letters = (text, base) =>
    text.split('').map((ch, i) => (
      <span key={`${text}-${i}`} className="preloader__mask">
        <motion.span
          className="preloader__letter"
          initial={reduce ? false : { y: '110%' }}
          animate={{ y: '0%' }}
          transition={{ delay: base + i * 0.045, duration: 0.7, ease }}
        >
          {ch}
        </motion.span>
      </span>
    ))

  return (
    <motion.div
      className="preloader"
      role="progressbar"
      aria-label="Loading portfolio"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={count}
      exit={{ transition: { duration: 1.15 } }}
    >
      <motion.div
        className="preloader__panel preloader__panel--top"
        exit={{ y: '-101%', transition: { duration: 0.95, ease, delay: 0.15 } }}
      />
      <motion.div
        className="preloader__panel preloader__panel--bottom"
        exit={{ y: '101%', transition: { duration: 0.95, ease, delay: 0.15 } }}
      />

      <motion.div className="preloader__content" exit={{ opacity: 0, transition: { duration: 0.35 } }}>
        <div className="preloader__top" aria-hidden="true">
          <span>&gt; {profile.name.toUpperCase().replace(' ', '_')}</span>
          <span>//LOADING_PORTFOLIO</span>
        </div>

        <div className="preloader__center" aria-hidden="true">
          <p className="preloader__greeting" key={word}>
            <span className="preloader__dot" />
            {GREETINGS[word]}
          </p>
          <h1 className="preloader__name">
            <span className="preloader__line">{letters(first, 1.15)}</span>
            <span className="preloader__line preloader__line--accent">{letters(last, 1.45)}<span className="hero-caret">_</span></span>
          </h1>
        </div>

        <div className="preloader__bottom" aria-hidden="true">
          <div className="preloader__count">
            {String(count).padStart(3, '0')}
            <small>%</small>
          </div>
          <div className="preloader__meta">
            <span>{profile.roles?.[0] ?? 'Software Developer'}</span>
            <span>{profile.location}</span>
          </div>
        </div>

        <div className="preloader__bar" aria-hidden="true">
          <span style={{ transform: `scaleX(${count / 100})` }} />
        </div>
      </motion.div>
    </motion.div>
  )
}
