import { useEffect, useRef } from 'react'

// Technologies shown on the sphere, coloured by category (hue in degrees)
const AMBER = 38 // languages
const VIOLET = 268 // machine learning & data
const PINK = 325 // generative AI
const GREEN = 152 // build & tools

const LABELS = [
  { text: 'Python', hue: AMBER },
  { text: 'TypeScript', hue: AMBER },
  { text: 'JavaScript', hue: AMBER },
  { text: 'scikit-learn', hue: VIOLET },
  { text: 'Gemini', hue: PINK },
  { text: 'RAG', hue: PINK },
  { text: 'LLM Agents', hue: PINK },
  { text: 'NLP', hue: VIOLET },
  { text: 'k-means', hue: VIOLET },
  { text: 'PaddleOCR', hue: VIOLET },
  { text: 'Playwright', hue: GREEN },
  { text: 'React', hue: GREEN },
  { text: 'IoT', hue: GREEN },
  { text: 'Machine Learning', hue: VIOLET },
  { text: 'Data Science', hue: VIOLET },
  { text: 'EDA', hue: VIOLET },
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

    // Each dot gets a starting hue from its position, so the sphere is a rainbow gradient
    const dots = spherePoints(DOT_COUNT).map((p) => ({
      ...p,
      hue: ((p.y + 1) * 120 + p.x * 50 + 200) % 360,
      ox: 0,
      oy: 0,
      vx: 0,
      vy: 0,
    }))
    const labels = spherePoints(LABELS.length, 0.3).map((p, i) => ({
      ...p,
      text: LABELS[i].text,
      hue: LABELS[i].hue,
      ox: 0,
      oy: 0,
      vx: 0,
      vy: 0,
    }))

    let size = 0
    let dpr = 1
    let light = false
    let font = 'system-ui, sans-serif'
    let ay = 0 // spin
    let ax = 0 // tilt
    let targetAx = 0
    let spin = 0.0035
    let hueShift = 0
    const pointer = { x: 0, y: 0, active: false }
    let raf = 0
    let visible = true

    const readTheme = () => {
      light = document.documentElement.classList.contains('tone-light')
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

      const center = size / 2
      const radius = size * 0.37

      // Faint multicolour glass body + rim
      const body = ctx.createRadialGradient(size * 0.4, size * 0.36, size * 0.04, center, center, radius * 1.1)
      body.addColorStop(0, light ? '#7c3aed1a' : '#a78bfa2e')
      body.addColorStop(0.6, light ? '#0891b20f' : '#22d3ee14')
      body.addColorStop(1, light ? '#db277708' : '#f472b60a')
      ctx.beginPath()
      ctx.arc(center, center, radius, 0, Math.PI * 2)
      ctx.fillStyle = body
      ctx.fill()
      const rim = ctx.createLinearGradient(0, 0, size, size)
      rim.addColorStop(0, light ? '#0891b299' : '#22d3ee80')
      rim.addColorStop(0.5, light ? '#7c3aed99' : '#a78bfa80')
      rim.addColorStop(1, light ? '#db277799' : '#f472b680')
      ctx.lineWidth = 1.2
      ctx.strokeStyle = rim
      ctx.stroke()

      // Collect everything, sort back-to-front so the front is drawn last
      const drawn = []
      for (const d of dots) {
        const { sx, sy, depth } = project(d)
        flutter(d, sx, sy, 9)
        drawn.push({
          kind: 'dot',
          x: sx + d.ox,
          y: sy + d.oy,
          depth,
          hue: d.hue + hueShift,
          lift: Math.min(1, Math.hypot(d.ox, d.oy) / 14),
        })
      }
      for (const l of labels) {
        const { sx, sy, depth } = project(l)
        flutter(l, sx, sy, 4)
        drawn.push({
          kind: 'label',
          x: sx + l.ox,
          y: sy + l.oy,
          depth,
          hue: l.hue,
          text: l.text,
          lift: Math.min(1, Math.hypot(l.ox, l.oy) / 14),
        })
      }
      drawn.sort((a, b) => a.depth - b.depth)

      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      for (const it of drawn) {
        const hue = Math.round(it.hue) % 360
        if (it.kind === 'dot') {
          // Dots pushed by the cursor glow brighter and grow a little
          ctx.globalAlpha = Math.min(1, 0.26 + it.depth * 0.7 + it.lift * 0.5)
          ctx.fillStyle = light
            ? `hsl(${hue} 80% ${46 - it.lift * 8}%)`
            : `hsl(${hue} 92% ${64 + it.lift * 14}%)`
          ctx.beginPath()
          ctx.arc(it.x, it.y, 1.1 + it.depth * 1.8 + it.lift * 1.6, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.globalAlpha = Math.min(1, 0.4 + it.depth * 0.6 + it.lift * 0.3)
          ctx.fillStyle = light ? `hsl(${hue} 78% 36%)` : `hsl(${hue} 95% 74%)`
          ctx.font = `600 ${Math.round(10 + it.depth * 6 + it.lift * 2)}px ${font}`
          if (!light && it.depth > 0.45) {
            ctx.shadowColor = `hsl(${hue} 95% 60%)`
            ctx.shadowBlur = 10 * it.depth
          }
          ctx.fillText(it.text, it.x, it.y)
          ctx.shadowBlur = 0
        }
      }
      ctx.globalAlpha = 1
    }

    const frame = () => {
      raf = requestAnimationFrame(frame)
      if (!visible) return
      if (!reduceMotion) {
        hueShift += 0.25 // colours slowly drift around the sphere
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
    // Re-read the theme when the light/dark toggle is used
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
      {/* Soft multicolour glow behind the sphere */}
      <div
        className="absolute inset-[6%] rounded-full pointer-events-none opacity-80"
        style={{
          background: `
            radial-gradient(circle at 28% 30%, #22d3ee47 0%, transparent 52%),
            radial-gradient(circle at 74% 34%, #f472b633 0%, transparent 50%),
            radial-gradient(circle at 56% 76%, #a78bfa47 0%, transparent 55%)
          `,
          filter: 'blur(22px)',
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
