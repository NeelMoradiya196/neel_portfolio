import { useEffect, useRef } from 'react'

// Technologies shown on the sphere
const LABELS = [
  'Python', 'TypeScript', 'JavaScript', 'scikit-learn', 'Gemini', 'RAG',
  'LLM Agents', 'NLP', 'k-means', 'PaddleOCR', 'Playwright', 'React',
  'IoT', 'Machine Learning', 'Data Science', 'EDA',
]
const DOT_COUNT = 460

// Evenly spread points over a unit sphere (Fibonacci sphere)
function spherePoints(n, offset = 0) {
  const pts = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - ((i + 0.5 + offset) / n) * 2
    const r = Math.sqrt(1 - y * y)
    const t = golden * i
    pts.push({ x: Math.cos(t) * r, y, z: Math.sin(t) * r })
  }
  return pts
}

export default function GlassOrb() {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    const ctx = canvas.getContext('2d')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const dots = spherePoints(DOT_COUNT).map((p) => ({ ...p, ox: 0, oy: 0, vx: 0, vy: 0 }))
    const labels = spherePoints(LABELS.length, 0.3).map((p, i) => ({
      ...p,
      text: LABELS[i],
      ox: 0,
      oy: 0,
      vx: 0,
      vy: 0,
    }))

    let size = 0
    let dpr = 1
    let colors = { accent: '#38bdf8', ink: '#e2e8f0' }
    let font = 'system-ui, sans-serif'
    let ay = 0 // spin
    let ax = 0 // tilt
    let targetAx = 0
    let spin = 0.0035
    const pointer = { x: 0, y: 0, active: false }
    let raf = 0
    let visible = true

    const readTheme = () => {
      const cs = getComputedStyle(document.documentElement)
      colors = {
        accent: cs.getPropertyValue('--color-accent').trim() || colors.accent,
        ink: cs.getPropertyValue('--color-ink').trim() || colors.ink,
      }
      font = getComputedStyle(document.body).fontFamily || font
    }

    const resize = () => {
      // offsetWidth ignores the entrance animation's scale transform
      size = wrap.offsetWidth
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(size * dpr)
      canvas.height = Math.round(size * dpr)
      canvas.style.width = `${size}px`
      canvas.style.height = `${size}px`
    }

    // Rotate a point (spin around Y, then tilt around X) and project to the screen
    const project = (p) => {
      const cosY = Math.cos(ay)
      const sinY = Math.sin(ay)
      const cosX = Math.cos(ax)
      const sinX = Math.sin(ax)
      const x1 = p.x * cosY + p.z * sinY
      const z1 = -p.x * sinY + p.z * cosY
      const y2 = p.y * cosX - z1 * sinX
      const z2 = p.y * sinX + z1 * cosX
      const R = size * 0.37
      const persp = 1 / (1 - z2 * 0.22)
      return { sx: size / 2 + x1 * R * persp, sy: size / 2 + y2 * R * persp, depth: (z2 + 1) / 2 }
    }

    // Push things away from the pointer, then spring back (the "flutter")
    const flutter = (item, sx, sy, strength) => {
      if (pointer.active && !reduceMotion) {
        const dx = sx + item.ox - pointer.x
        const dy = sy + item.oy - pointer.y
        const dist = Math.hypot(dx, dy)
        const radius = size * 0.24
        if (dist < radius && dist > 0.01) {
          const f = (1 - dist / radius) ** 2 * strength
          item.vx += (dx / dist) * f
          item.vy += (dy / dist) * f
        }
      }
      item.vx += -item.ox * 0.07
      item.vy += -item.oy * 0.07
      item.vx *= 0.86
      item.vy *= 0.86
      item.ox += item.vx
      item.oy += item.vy
    }

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, size, size)

      // Faint glass body + rim
      const g = ctx.createRadialGradient(size * 0.4, size * 0.36, size * 0.05, size / 2, size / 2, size * 0.46)
      g.addColorStop(0, colors.accent + '26')
      g.addColorStop(1, colors.accent + '08')
      ctx.beginPath()
      ctx.arc(size / 2, size / 2, size * 0.37, 0, Math.PI * 2)
      ctx.fillStyle = g
      ctx.fill()
      ctx.lineWidth = 1
      ctx.strokeStyle = colors.accent + '40'
      ctx.stroke()

      // Collect everything, sort back-to-front so the front is drawn last
      const drawn = []
      for (const d of dots) {
        const { sx, sy, depth } = project(d)
        flutter(d, sx, sy, 9)
        drawn.push({ kind: 'dot', x: sx + d.ox, y: sy + d.oy, depth })
      }
      for (const l of labels) {
        const { sx, sy, depth } = project(l)
        flutter(l, sx, sy, 4)
        drawn.push({ kind: 'label', x: sx + l.ox, y: sy + l.oy, depth, text: l.text })
      }
      drawn.sort((a, b) => a.depth - b.depth)

      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      for (const it of drawn) {
        if (it.kind === 'dot') {
          ctx.globalAlpha = 0.12 + it.depth * 0.78
          ctx.fillStyle = colors.accent
          ctx.beginPath()
          ctx.arc(it.x, it.y, 0.9 + it.depth * 1.7, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.globalAlpha = 0.12 + it.depth * 0.88
          ctx.fillStyle = colors.ink
          ctx.font = `600 ${Math.round(10 + it.depth * 6)}px ${font}`
          ctx.fillText(it.text, it.x, it.y)
        }
      }
      ctx.globalAlpha = 1
    }

    const frame = () => {
      raf = requestAnimationFrame(frame)
      if (!visible) return
      if (!reduceMotion) {
        if (pointer.active) {
          // Hovering: spin follows the cursor's side, sphere tilts toward its height
          const nx = (pointer.x - size / 2) / (size / 2)
          const ny = (pointer.y - size / 2) / (size / 2)
          spin += (0.0035 + nx * 0.014 - spin) * 0.06
          targetAx = ny * 0.55
        } else {
          spin += (0.0035 - spin) * 0.04
          targetAx = 0
        }
        ax += (targetAx - ax) * 0.06
        ay += spin
      }
      draw()
    }

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      const k = rect.width ? size / rect.width : 1
      pointer.x = (e.clientX - rect.left) * k
      pointer.y = (e.clientY - rect.top) * k
      pointer.active = true
    }
    const onLeave = () => {
      pointer.active = false
    }

    readTheme()
    resize()
    if (reduceMotion) {
      ay = 0.6
      draw()
    } else {
      frame()
    }

    const ro = new ResizeObserver(() => {
      resize()
      if (reduceMotion) draw()
    })
    ro.observe(wrap)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    io.observe(wrap)
    // Re-read colours when the light/dark theme is toggled
    const mo = new MutationObserver(() => {
      readTheme()
      if (reduceMotion) draw()
    })
    mo.observe(document.documentElement, { attributes: true })

    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    canvas.addEventListener('pointercancel', onLeave)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('pointercancel', onLeave)
    }
  }, [])

  return (
    <div ref={wrapRef} className="relative size-[clamp(280px,31vw,460px)] sunrise">
      {/* Soft glow behind the sphere */}
      <div
        className="absolute inset-[8%] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, #38bdf829 0%, #38bdf80f 55%, transparent 72%)',
          filter: 'blur(18px)',
        }}
      />
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Interactive sphere of the technologies Neel works with"
        className="relative block"
        style={{ touchAction: 'pan-y' }}
      />
    </div>
  )
}
