import { useEffect, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'framer-motion'

export default function Counter({ to, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -40px 0px' })
  const reduce = useReducedMotion()
  const [v, setV] = useState(0)

  useEffect(() => {
    if (!inView) return undefined
    if (reduce) { setV(to); return undefined }
    const c = animate(0, to, { duration: 1.8, ease: 'easeOut', onUpdate: (l) => setV(Math.round(l)) })
    return () => c.stop()
  }, [inView, to, reduce])

  return <span ref={ref} style={{ display: 'inline-block', minWidth: '1ch' }}>{v}{suffix}</span>
}
