import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { POSES } from '../robotStates'

const ORANGE = '#F97316'
const ORANGE_DARK = '#EA580C'
const METAL = '#2A3447'
const TAU = Math.PI * 2
const damp = THREE.MathUtils.damp

// Arm raise (radians from hanging) per pose: [left, right]
const ARMS = {
  home: [0.35, 2.25],
  about: [0.3, 1.45],
  skills: [2.3, 2.3],
  experience: [0.45, 1.75],
  projects: [2.75, 2.75],
  certifications: [0.45, 0.45],
  contact: [2.25, 2.25],
  theme: [2.6, 2.6],
}
// Head tilt (z) and nod (x) per pose
const HEAD = {
  about: { z: -0.2, x: -0.12 },
  contact: { z: 0.12, x: 0 },
  experience: { z: 0.05, x: 0.05 },
  projects: { z: 0, x: -0.1 },
}

/* ---------- face texture (drawn on a canvas, glows in the accent colour) ---------- */
function drawFace(ctx, pose, accent, blink, ox, oy) {
  const W = 512
  const H = 256
  ctx.clearRect(0, 0, W, H)
  ctx.save()
  ctx.beginPath()
  if (ctx.roundRect) ctx.roundRect(0, 0, W, H, 120)
  else ctx.rect(0, 0, W, H)
  ctx.fillStyle = '#05080D'
  ctx.fill()
  ctx.clip()
  ctx.translate(ox, oy)
  ctx.shadowColor = accent
  ctx.shadowBlur = 24
  ctx.strokeStyle = accent
  ctx.fillStyle = accent
  ctx.lineWidth = 11
  ctx.lineCap = 'round'

  const eyeY = 100
  const xs = [150, 362]
  const p = POSES[pose] ?? POSES.home

  xs.forEach((x) => {
    ctx.beginPath()
    if (p.eyes === 'happy') {
      ctx.moveTo(x - 32, eyeY + 16)
      ctx.quadraticCurveTo(x, eyeY - 36, x + 32, eyeY + 16)
      ctx.stroke()
    } else if (p.eyes === 'think') {
      ctx.ellipse(x + 14, eyeY - 14, 26, 26 * Math.max(blink, 0.08), 0, 0, TAU)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(x + 22, eyeY - 20, 6, 0, TAU)
      ctx.fill()
    } else if (p.eyes === 'power') {
      ctx.fillStyle = '#CFFAFE'
      ctx.shadowBlur = 38
      ctx.beginPath()
      if (ctx.roundRect) ctx.roundRect(x - 40, eyeY - 14, 80, 28, 14)
      else ctx.rect(x - 40, eyeY - 14, 80, 28)
      ctx.fill()
      ctx.fillStyle = accent
      ctx.shadowBlur = 24
    } else if (p.eyes === 'star') {
      ctx.fillStyle = '#FDE047'
      ctx.shadowColor = '#FACC15'
      for (let i = 0; i < 10; i += 1) {
        const r = i % 2 === 0 ? 40 : 17
        const a = -Math.PI / 2 + (i * Math.PI) / 5
        const sx = x + Math.cos(a) * r
        const sy = eyeY + Math.sin(a) * r
        if (i === 0) ctx.moveTo(sx, sy)
        else ctx.lineTo(sx, sy)
      }
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = accent
      ctx.shadowColor = accent
    } else {
      ctx.ellipse(x, eyeY, 34, 34 * Math.max(blink, 0.06), 0, 0, TAU)
      ctx.stroke()
      ctx.beginPath()
      ctx.fillStyle = '#E0F7FF'
      ctx.arc(x - 9, eyeY - 10 * blink, 6, 0, TAU)
      ctx.fill()
      ctx.fillStyle = accent
    }
  })

  ctx.beginPath()
  if (p.mouth === 'flat') {
    ctx.moveTo(222, 178)
    ctx.lineTo(290, 178)
    ctx.stroke()
  } else if (p.mouth === 'open') {
    ctx.moveTo(198, 152)
    ctx.quadraticCurveTo(256, 232, 314, 152)
    ctx.closePath()
    ctx.fill()
  } else {
    ctx.moveTo(204, 160)
    ctx.quadraticCurveTo(256, 216, 308, 160)
    ctx.stroke()
  }
  ctx.restore()
}

function Leg({ index, setRef }) {
  const a = (index / 6) * TAU + Math.PI / 6
  const dark = Math.sin(a) < -0.2
  return (
    <group position={[Math.cos(a) * 0.44, -1.18, Math.sin(a) * 0.44]} rotation={[0, -a, 0]}>
      <group ref={(g) => setRef(index, g)} rotation={[0, 0, 0.55]}>
        <mesh position={[0, -0.34, 0]}>
          <capsuleGeometry args={[0.16, 0.36, 6, 14]} />
          <meshStandardMaterial color={dark ? ORANGE_DARK : ORANGE} roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.74, 0]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color="#0B0F14" roughness={0.5} />
        </mesh>
        {!dark && (
          <mesh position={[0.135, -0.3, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.16, 0.2]} />
            <meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={0.15} />
          </mesh>
        )}
      </group>
    </group>
  )
}

function Arm({ side, groupRef, accent }) {
  return (
    <group ref={groupRef} position={[side * 0.74, -0.5, 0]}>
      <mesh position={[0, -0.28, 0]}>
        <capsuleGeometry args={[0.13, 0.36, 6, 12]} />
        <meshStandardMaterial color={METAL} roughness={0.45} metalness={0.3} />
      </mesh>
      <mesh position={[0, -0.16, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.14, 18]} />
        <meshStandardMaterial color={ORANGE} roughness={0.4} />
      </mesh>
      <group position={[0, -0.66, 0]}>
        <mesh>
          <sphereGeometry args={[0.17, 18, 18]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([dx, dy]) => (
          <mesh key={`${dx}${dy}`} position={[dx * 0.13, dy * 0.13, 0.12]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshBasicMaterial color="#E0F7FF" toneMapped={false} />
          </mesh>
        ))}
        <pointLight color={accent} intensity={0.9} distance={2.2} />
      </group>
    </group>
  )
}

const PARTICLES = 22

function Scene({ pose, accent, ptr, spinKey, drag }) {
  const root = useRef()
  const head = useRef()
  const armL = useRef()
  const armR = useRef()
  const legs = useRef([])
  const orbit = useRef()
  const orbitMat = useRef()
  const ring = useRef()
  const chest = useRef()
  const parts = useRef([])
  const partState = useRef(Array.from({ length: PARTICLES }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), life: 0 })))
  const spinT = useRef(-1)
  const lastKey = useRef('')
  const pulse = useRef(0)

  const { canvas, ctx, texture } = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 256
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 4
    return { canvas: c, ctx: c.getContext('2d'), texture: t }
  }, [])
  useEffect(() => () => texture.dispose(), [texture])

  // spin on demand (theme change / poke)
  useEffect(() => { if (spinKey) spinT.current = 0 }, [spinKey])

  // particle burst whenever the pose changes into a celebratory one
  useEffect(() => {
    const info = POSES[pose]
    const kind = info?.confetti ? 'confetti' : info?.heart ? 'heart' : pose === 'skills' ? 'spark' : null
    if (!kind) return
    const palette = kind === 'confetti' ? ['#22D3EE', '#FDE047', '#F472B6', '#34D399', '#A78BFA', accent]
      : kind === 'heart' ? ['#F43F5E', '#FB7185', '#FDA4AF'] : [accent, '#CFFAFE']
    partState.current.forEach((s, i) => {
      s.life = 1.4 + Math.random() * 0.5
      s.p.set((Math.random() - 0.5) * 0.6, 0.4 + Math.random() * 0.3, 0.3)
      const ang = Math.random() * TAU
      const up = kind === 'heart' ? 1.2 : 2.2
      s.v.set(Math.cos(ang) * 1.6, up + Math.random() * 1.2, Math.sin(ang) * 0.8)
      const m = parts.current[i]
      if (m) m.material.color.set(palette[i % palette.length])
    })
  }, [pose, spinKey, accent])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const info = POSES[pose] ?? POSES.home
    const [aL, aR] = ARMS[pose] ?? ARMS.home

    // ---- root: float, yaw (drag/spin/sway), jump ----
    const r = root.current
    if (r) {
      const d = drag.current
      if (!d.active) {
        const target = Math.round(d.yaw / TAU) * TAU
        d.yaw = damp(d.yaw, target, 3.2, dt)
      }
      let spin = 0
      if (spinT.current >= 0) {
        spinT.current += dt
        const k = Math.min(spinT.current / 1.3, 1)
        spin = (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2) * TAU
        if (k >= 1) spinT.current = -1
      }
      r.rotation.y = d.yaw + spin + Math.sin(t * 0.8) * 0.1
      let y = 0.5 + Math.sin(t * 1.6) * 0.05
      let sy = 1
      if (pose === 'projects' || pose === 'theme') {
        const j = Math.abs(Math.sin(t * 4))
        y += j * 0.42
        sy = 1 + (j - 0.5) * 0.08
      }
      r.position.y = damp(r.position.y, y, 14, dt)
      r.scale.y = damp(r.scale.y, sy, 12, dt)
    }

    // ---- head follows the cursor ----
    const h = head.current
    if (h) {
      const tilt = HEAD[pose] ?? { z: 0, x: 0 }
      h.rotation.y = damp(h.rotation.y, ptr.current.x * 0.55, 6, dt)
      h.rotation.x = damp(h.rotation.x, -ptr.current.y * 0.28 + tilt.x, 6, dt)
      h.rotation.z = damp(h.rotation.z, tilt.z, 5, dt)
    }

    // ---- arms ----
    const wave = info.wave
    const wR = wave ? Math.sin(t * 9) * 0.32 : 0
    const wL = wave === 'lr' ? Math.sin(t * 9 + 1.3) * 0.32 : 0
    const idle = Math.sin(t * 1.6) * 0.04
    if (armL.current) {
      armL.current.rotation.z = damp(armL.current.rotation.z, -(aL + wL + idle), 7, dt)
      armL.current.rotation.x = damp(armL.current.rotation.x, pose === 'experience' ? 0.1 : 0.12, 6, dt)
    }
    if (armR.current) {
      armR.current.rotation.z = damp(armR.current.rotation.z, aR + wR + idle, 7, dt)
      armR.current.rotation.x = damp(armR.current.rotation.x, pose === 'about' ? -0.5 : 0.12, 6, dt)
    }

    // ---- legs shuffle ----
    legs.current.forEach((g, i) => {
      if (g) g.rotation.z = 0.55 + Math.sin(t * (pose === 'projects' ? 8 : 2.4) + i * 1.1) * (pose === 'projects' ? 0.22 : 0.07)
    })

    // ---- orbit ring + floor ring + chest ----
    const strong = pose === 'skills' || pose === 'theme'
    if (orbit.current) {
      orbit.current.rotation.y += dt * (strong ? 2.4 : 0.7)
      orbit.current.rotation.x = 0.35
    }
    if (orbitMat.current) orbitMat.current.opacity = damp(orbitMat.current.opacity, strong ? 0.95 : 0.28, 4, dt)
    if (ring.current) ring.current.scale.setScalar(1 + Math.sin(t * 2) * 0.03)
    if (chest.current) {
      pulse.current = pose === 'certifications' ? 1 + Math.sin(t * 6) * 0.2 : 1
      chest.current.scale.setScalar(damp(chest.current.scale.x, pulse.current, 8, dt))
    }

    // ---- particles ----
    partState.current.forEach((s, i) => {
      const m = parts.current[i]
      if (!m) return
      if (s.life > 0) {
        s.life -= dt
        s.v.y -= 3.4 * dt
        s.p.addScaledVector(s.v, dt)
        m.position.copy(s.p)
        m.rotation.x += dt * 6
        m.rotation.y += dt * 5
        m.scale.setScalar(Math.max(s.life / 1.4, 0))
      } else {
        m.scale.setScalar(0)
      }
    })

    // ---- face texture (redraw only when something visible changed) ----
    const phase = t % 4.2
    const blink = phase > 4 ? Math.abs((phase - 4.1) / 0.1) : 1
    const bq = Math.round(Math.min(blink, 1) * 4) / 4
    const ox = Math.round(ptr.current.x * 14)
    const oy = Math.round(-ptr.current.y * 8)
    const key = `${pose}|${accent}|${bq}|${ox}|${oy}`
    if (key !== lastKey.current) {
      lastKey.current = key
      drawFace(ctx, pose, accent, bq, ox, oy)
      texture.needsUpdate = true
    }
  })

  return (
    <>
      <ambientLight intensity={0.85} />
      <hemisphereLight args={['#ffffff', '#3b2a1a', 0.7]} />
      <directionalLight position={[3, 4, 5]} intensity={2.1} />
      <pointLight position={[-3, 1.5, -2]} intensity={14} color={accent} distance={9} />

      <group ref={root} position={[0, 0.5, 0]}>
        {/* legs (six) */}
        {Array.from({ length: 6 }, (_, i) => (
          <Leg key={i} index={i} setRef={(idx, g) => { legs.current[idx] = g }} />
        ))}

        {/* torso */}
        <RoundedBox args={[1.05, 0.95, 0.85]} radius={0.3} smoothness={5} position={[0, -0.72, 0]}>
          <meshStandardMaterial color={METAL} roughness={0.45} metalness={0.35} />
        </RoundedBox>
        <mesh position={[0, -1.06, 0]}>
          <cylinderGeometry args={[0.6, 0.55, 0.22, 32]} />
          <meshStandardMaterial color={ORANGE} roughness={0.35} />
        </mesh>
        <group ref={chest} position={[0, -0.7, 0.44]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.06, 28]} />
            <meshStandardMaterial color="#DC2626" emissive="#DC2626" emissiveIntensity={0.7} />
          </mesh>
          <mesh rotation={[0, 0, 0]}>
            <torusGeometry args={[0.125, 0.022, 10, 32]} />
            <meshStandardMaterial color="#fff" />
          </mesh>
        </group>

        <Arm side={-1} groupRef={armL} accent={accent} />
        <Arm side={1} groupRef={armR} accent={accent} />

        {/* head */}
        <group ref={head} position={[0, 0.5, 0]}>
          <mesh position={[0, -0.62, 0]}>
            <cylinderGeometry args={[0.24, 0.28, 0.3, 18]} />
            <meshStandardMaterial color="#0B0F14" />
          </mesh>
          <RoundedBox args={[1.62, 1.2, 1.12]} radius={0.42} smoothness={6}>
            <meshStandardMaterial color={ORANGE} roughness={0.3} metalness={0.08} />
          </RoundedBox>
          <mesh position={[0, 0, 0.57]}>
            <planeGeometry args={[1.42, 0.71]} />
            <meshBasicMaterial map={texture} transparent toneMapped={false} />
          </mesh>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.88, 0.02, 0]}>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.24, 0.24, 0.22, 24]} />
                <meshStandardMaterial color={ORANGE_DARK} roughness={0.35} />
              </mesh>
              <mesh position={[s * 0.12, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[0.14, 0.03, 10, 28, Math.PI * 1.4]} />
                <meshStandardMaterial color="#fff" />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.62, 0]}>
            <sphereGeometry args={[0.05, 10, 10]} />
            <meshStandardMaterial color="#0B0F14" />
          </mesh>
        </group>

        {/* orbit ring echoing the theme orb */}
        <group ref={orbit} position={[0, -0.35, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.55, 0.012, 8, 120]} />
            <meshBasicMaterial ref={orbitMat} color={accent} transparent opacity={0.28} toneMapped={false} />
          </mesh>
          <mesh position={[1.55, 0, 0]}>
            <sphereGeometry args={[0.05, 12, 12]} />
            <meshBasicMaterial color={accent} toneMapped={false} />
          </mesh>
        </group>

        {/* particles */}
        {Array.from({ length: PARTICLES }, (_, i) => (
          <mesh key={i} ref={(m) => { parts.current[i] = m }} scale={0}>
            <boxGeometry args={[0.1, 0.1, 0.03]} />
            <meshBasicMaterial color="#fff" toneMapped={false} />
          </mesh>
        ))}
      </group>

      <mesh ref={ring} position={[0, -1.78, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.9, 1.08, 48]} />
        <meshBasicMaterial color={accent} transparent opacity={0.35} toneMapped={false} />
      </mesh>
    </>
  )
}

export default function Robot3D({ pose, accent, ptr, spinKey, onPoke }) {
  const drag = useRef({ active: false, x: 0, yaw: 0, moved: 0 })

  const down = (e) => {
    drag.current.active = true
    drag.current.x = e.clientX
    drag.current.moved = 0
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const move = (e) => {
    const d = drag.current
    if (!d.active) return
    const dx = e.clientX - d.x
    d.x = e.clientX
    d.moved += Math.abs(dx)
    d.yaw += dx * 0.016
  }
  const up = (e) => {
    const d = drag.current
    if (!d.active) return
    d.active = false
    e.currentTarget.releasePointerCapture?.(e.pointerId)
    if (d.moved < 6) onPoke()
  }

  return (
    <div
      className="robot-3d"
      role="button"
      tabIndex={0}
      aria-label="Robot assistant. Press for a reaction, drag sideways to spin it."
      title="Click for a reaction · drag to spin"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => { drag.current.active = false }}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPoke() } }}
    >
      <Canvas
        camera={{ position: [0, 0.2, 7.9], fov: 32 }}
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        style={{ pointerEvents: 'none' }}
      >
        <Scene pose={pose} accent={accent} ptr={ptr} spinKey={spinKey} drag={drag} />
      </Canvas>
    </div>
  )
}
