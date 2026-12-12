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
  { text: 'PaddleOCR', hue: VIOLET },
  { text: 'Playwright', hue: GREEN },
  { text: 'React', hue: GREEN },
  { text: 'IoT', hue: GREEN },
  { text: 'Data Science', hue: VIOLET },
]
const DOT_COUNT = 460
const SPHERE = 0.37 // sphere radius as a fraction of the canvas size
const LABEL_RADIUS = 0.8 // labels sit on a smaller sphere, inside the dots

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

// Rounded rectangle path that works in every browser
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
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
      focus: 0, // 0..1, eases in when the cursor is over the label
    }))

    let size = 0
    let dpr = 1
    let light = false
    let font = 'system-ui, sans-serif'
    let ay = 0 // spin
    let ax = 0 // tilt
    let targetAx = 0
    let spin = 0.0035
    let kick = 0 // extra spin after a click, eases back to 0
    let hueShift = 0
    const pointer = { x: 0, y: 0, active: false }
    let ripples = []
    let raf = 0
    let visible = true
    const widthCache = new Map()

    const readTheme = () => {
      light = document.documentElement.classList.contains('tone-light')
      font = getComputedStyle(document.body).fontFamily || font
      widthCache.clear()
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
    const project = (p, scale = 1) => {
      const cosY = Math.cos(ay)
      const sinY = Math.sin(ay)
      const cosX = Math.cos(ax)
      const sinX = Math.sin(ax)
      const x1 = p.x * cosY + p.z * sinY
      const z1 = -p.x * sinY + p.z * cosY
      const y2 = p.y * cosX - z1 * sinX
      const z2 = p.y * sinX + z1 * cosX
      const R = size * SPHERE * scale
      const persp = 1 / (1 - z2 * 0.22)
      return { sx: size / 2 + x1 * R * persp, sy: size / 2 + y2 * R * persp, depth: (z2 + 1) / 2 }
    }

    // Gentle push away from the cursor + a smooth ripple after a click, then spring back
    const physics = (item, sx, sy, push, wave, now) => {
      const x = sx + item.ox
      const y = sy + item.oy
      if (pointer.active && !reduceMotion && push > 0) {
        const dx = x - pointer.x
        const dy = y - pointer.y
        const dist = Math.hypot(dx, dy)
        const radius = size * 0.26
        if (dist < radius && dist > 0.01) {
          const t = 1 - dist / radius
          const f = t * t * (3 - 2 * t) * push // smoothstep falloff
          item.vx += (dx / dist) * f
          item.vy += (dy / dist) * f
        }
      }
      for (const r of ripples) {
        const age = Math.max(0, now - r.t0) / 1000
        const ringR = age * size * 0.85
        const amp = Math.max(0, 1 - age / 1.3) ** 2
        const dx = x - r.x
        const dy = y - r.y
        const dist = Math.hypot(dx, dy)
        if (dist > 0.01) {
          const delta = dist - ringR
          const sigma = size * 0.06
          const g = Math.exp(-(delta * delta) / (2 * sigma * sigma))
          const f = g * amp * wave
          item.vx += (dx / dist) * f
          item.vy += (dy / dist) * f
        }
      }
      item.vx += -item.ox * 0.055
      item.vy += -item.oy * 0.055
      item.vx *= 0.9
      item.vy *= 0.9
      item.ox += item.vx
      item.oy += item.vy
      // never let a dot drift far from the glass
      const maxD = size * 0.045
      const m = Math.hypot(item.ox, item.oy)
      if (m > maxD) {
        item.ox *= maxD / m
        item.oy *= maxD / m
      }
    }

    const labelWidth = (text, px) => {
      const key = `${text}|${px}`
      let w = widthCache.get(key)
      if (w === undefined) {
        ctx.font = `600 ${px}px ${font}`
        w = ctx.measureText(text).width
        widthCache.set(key, w)
      }
      return w
    }

    const draw = (now) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, size, size)

      const center = size / 2
      const radius = size * SPHERE

      // ── Glass shell ────────────────────────────────────────────
      // Body: clear in the middle, tinted towards the edge (like real glass)
      const body = ctx.createRadialGradient(center, center, radius * 0.45, center, center, radius * 1.02)
      body.addColorStop(0, '#ffffff00')
      body.addColorStop(0.7, light ? '#7c3aed12' : '#a78bfa14')
      body.addColorStop(0.92, light ? '#0891b226' : '#22d3ee2e')
      body.addColorStop(1, light ? '#db277740' : '#f472b650')
      ctx.beginPath()
      ctx.arc(center, center, radius, 0, Math.PI * 2)
      ctx.fillStyle = body
      ctx.fill()

      // Soft coloured glow inside, bottom right
      const bounce = ctx.createRadialGradient(center + radius * 0.45, center + radius * 0.5, 0, center + radius * 0.45, center + radius * 0.5, radius * 0.7)
      bounce.addColorStop(0, light ? '#f472b633' : '#f472b640')
      bounce.addColorStop(1, '#f472b600')
      ctx.save()
      ctx.beginPath()
      ctx.arc(center, center, radius, 0, Math.PI * 2)
      ctx.clip()
      ctx.fillStyle = bounce
      ctx.fillRect(0, 0, size, size)
      ctx.restore()

      // Rim light
      const rim = ctx.createLinearGradient(0, 0, size, size)
      rim.addColorStop(0, light ? '#0891b2aa' : '#22d3eeb0')
      rim.addColorStop(0.5, light ? '#7c3aedaa' : '#a78bfab0')
      rim.addColorStop(1, light ? '#db2777aa' : '#f472b6b0')
      ctx.lineWidth = 1.4
      ctx.strokeStyle = rim
      ctx.beginPath()
      ctx.arc(center, center, radius, 0, Math.PI * 2)
      ctx.stroke()

      // ── Collect dots and labels ────────────────────────────────
      const dotItems = []
      for (const d of dots) {
        const { sx, sy, depth } = project(d)
        physics(d, sx, sy, 2.6, 0.7, now)
        dotItems.push({
          x: sx + d.ox,
          y: sy + d.oy,
          depth,
          hue: d.hue + hueShift,
          lift: Math.min(1, Math.hypot(d.ox, d.oy) / 16),
        })
      }
      dotItems.sort((a, b) => a.depth - b.depth)

      const labelItems = []
      let hovered = null
      for (const l of labels) {
        const { sx, sy, depth } = project(l, LABEL_RADIUS)
        // Labels barely move: a small parallax drift and a soft wobble on click
        const px = pointer.active ? ((pointer.x - center) / center) * -5 * depth : 0
        const py = pointer.active ? ((pointer.y - center) / center) * -5 * depth : 0
        l.ox += (px - l.ox) * 0.08
        l.oy += (py - l.oy) * 0.08
        const item = { l, x: sx + l.ox, y: sy + l.oy, depth }
        labelItems.push(item)
        if (pointer.active && depth > 0.42) {
          const d = Math.hypot(item.x - pointer.x, item.y - pointer.y)
          if (d < size * 0.085 && (!hovered || d < hovered.d)) hovered = { item, d }
        }
      }
      for (const it of labelItems) {
        const target = hovered && hovered.item === it ? 1 : 0
        it.l.focus += (target - it.l.focus) * 0.16
      }
      canvas.style.cursor = hovered ? 'pointer' : 'default'

      // ── Dots ───────────────────────────────────────────────────
      for (const it of dotItems) {
        const hue = Math.round(it.hue) % 360
        ctx.globalAlpha = Math.min(1, 0.26 + it.depth * 0.7 + it.lift * 0.5) * (hovered ? 0.8 : 1)
        ctx.fillStyle = light
          ? `hsl(${hue} 80% ${46 - it.lift * 8}%)`
          : `hsl(${hue} 92% ${64 + it.lift * 14}%)`
        ctx.beginPath()
        ctx.arc(it.x, it.y, 1.1 + it.depth * 1.8 + it.lift * 1.6, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      // ── Fine threads from the cursor to nearby dots ────────────
      if (pointer.active && !reduceMotion) {
        const reach = size * 0.2
        ctx.lineWidth = 0.7
        for (const it of dotItems) {
          if (it.depth < 0.4) continue
          const d = Math.hypot(it.x - pointer.x, it.y - pointer.y)
          if (d < reach) {
            const hue = Math.round(it.hue) % 360
            ctx.globalAlpha = (1 - d / reach) * 0.55
            ctx.strokeStyle = light ? `hsl(${hue} 80% 42%)` : `hsl(${hue} 95% 70%)`
            ctx.beginPath()
            ctx.moveTo(pointer.x, pointer.y)
            ctx.lineTo(it.x, it.y)
            ctx.stroke()
          }
        }
        ctx.globalAlpha = 1
      }

      // ── Click ripples ──────────────────────────────────────────
      if (ripples.length) {
        ctx.save()
        ctx.beginPath()
        ctx.arc(center, center, radius * 1.02, 0, Math.PI * 2)
        ctx.clip()
        for (const r of ripples) {
          const age = Math.max(0, now - r.t0) / 1000
          const amp = Math.max(0, 1 - age / 1.3)
          ctx.globalAlpha = amp * amp * 0.6
          ctx.lineWidth = 1.6
          ctx.strokeStyle = light ? '#7c3aed' : '#c4b5fd'
          ctx.beginPath()
          ctx.arc(r.x, r.y, age * size * 0.85, 0, Math.PI * 2)
          ctx.stroke()
        }
        ctx.restore()
        ctx.globalAlpha = 1
      }

      // ── Labels: little glass chips, always on top of the dots ──
      labelItems.sort((a, b) => a.depth - b.depth)
      // the hovered label is drawn last so nothing covers it
      if (hovered) {
        const i = labelItems.indexOf(hovered.item)
        labelItems.push(labelItems.splice(i, 1)[0])
      }
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      for (const it of labelItems) {
        const { l, depth } = it
        const focus = l.focus
        const px = Math.round(10 + depth * 5 + focus * 3)
        const w = labelWidth(l.text, px)
        const padX = 8
        const h = px + 9
        const halfW = w / 2 + padX
        // keep the whole chip inside the sphere
        let x = it.x
        const y = it.y
        const dy = y - center
        const maxDx = Math.sqrt(Math.max(0, (radius * 0.97) ** 2 - dy * dy)) - halfW
        const dx = x - center
        if (Math.abs(dx) > maxDx) x = center + Math.sign(dx) * Math.max(0, maxDx)

        const dim = hovered && focus < 0.5 ? 0.62 : 1
        const alpha = Math.min(1, 0.45 + depth * 0.55) * dim
        const hue = l.hue

        ctx.globalAlpha = alpha
        roundRect(ctx, x - halfW, y - h / 2, halfW * 2, h, h / 2)
        // dark/light backing so the text stays readable over dots, then a colour tint
        ctx.fillStyle = light ? 'rgba(241,245,249,0.72)' : 'rgba(15,23,42,0.62)'
        ctx.fill()
        ctx.fillStyle = light
          ? `hsla(${hue} 80% 50% / ${0.1 + focus * 0.18})`
          : `hsla(${hue} 95% 62% / ${0.14 + focus * 0.26})`
        ctx.fill()
        ctx.lineWidth = 1 + focus * 0.6
        ctx.strokeStyle = light
          ? `hsla(${hue} 78% 42% / ${0.5 + focus * 0.4})`
          : `hsla(${hue} 95% 72% / ${0.5 + focus * 0.4})`
        if (!light && depth > 0.45) {
          ctx.shadowColor = `hsl(${hue} 95% 60%)`
          ctx.shadowBlur = 6 + focus * 12
        }
        ctx.stroke()
        ctx.shadowBlur = 0

        ctx.fillStyle = light ? `hsl(${hue} 78% 30%)` : `hsl(${hue} 95% 82%)`
        ctx.font = `600 ${px}px ${font}`
        ctx.fillText(l.text, x, y + 0.5)
      }
      ctx.globalAlpha = 1

      // ── Specular highlight on top of everything (the glass shine) ─
      ctx.save()
      ctx.translate(center - radius * 0.36, center - radius * 0.5)
      ctx.rotate(-0.62)
      ctx.scale(1.9, 1)
      const shine = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 0.24)
      shine.addColorStop(0, light ? '#ffffffd9' : '#ffffff52')
      shine.addColorStop(1, '#ffffff00')
      ctx.fillStyle = shine
      ctx.beginPath()
      ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      if (window.__ORB_DEBUG) {
        window.__ORB_DEBUG.labels = labelItems.map((it) => ({ text: it.l.text, x: it.x, y: it.y, depth: it.depth }))
      }
    }

    const frame = (now) => {
      raf = requestAnimationFrame(frame)
      if (!visible) return
      if (!reduceMotion) {
        hueShift += 0.25 // colours slowly drift around the sphere
        if (pointer.active) {
          // Hovering: spin follows the cursor's side, sphere tilts gently toward its height
          const nx = (pointer.x - size / 2) / (size / 2)
          const ny = (pointer.y - size / 2) / (size / 2)
          spin += (0.0035 + nx * 0.008 - spin) * 0.05
          targetAx = ny * 0.4
        } else {
          spin += (0.0035 - spin) * 0.04
          targetAx = 0
        }
        kick *= 0.95
        ax += (targetAx - ax) * 0.05
        ay += spin + kick
        ripples = ripples.filter((r) => now - r.t0 < 1300)
      }
      draw(now)
    }

    const localPoint = (e) => {
      const rect = canvas.getBoundingClientRect()
      const k = rect.width ? size / rect.width : 1
      return { x: (e.clientX - rect.left) * k, y: (e.clientY - rect.top) * k }
    }
    const onMove = (e) => {
      const p = localPoint(e)
      pointer.x = p.x
      pointer.y = p.y
      pointer.active = true
    }
    const onLeave = () => {
      pointer.active = false
    }
    const onDown = (e) => {
      if (reduceMotion) return
      const p = localPoint(e)
      pointer.x = p.x
      pointer.y = p.y
      pointer.active = true
      ripples.push({ x: p.x, y: p.y, t0: performance.now() })
      kick += 0.012 // a soft nudge to the spin that fades away
    }

    readTheme()
    resize()
    if (reduceMotion) {
      ay = 0.6
      draw(performance.now())
    } else {
      raf = requestAnimationFrame(frame)
    }

    const ro = new ResizeObserver(() => {
      resize()
      if (reduceMotion) draw(performance.now())
    })
    ro.observe(wrap)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    io.observe(wrap)
    // Re-read the theme when the light/dark toggle is used
    const mo = new MutationObserver(() => {
      readTheme()
      if (reduceMotion) draw(performance.now())
    })
    mo.observe(document.documentElement, { attributes: true })

    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    canvas.addEventListener('pointercancel', onLeave)
    canvas.addEventListener('pointerdown', onDown)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('pointercancel', onLeave)
      canvas.removeEventListener('pointerdown', onDown)
    }
  }, [])

  return (
    <div
      ref={wrapRef}
      className="relative size-[clamp(280px,31vw,460px)] sunrise select-none"
      style={{ WebkitTapHighlightColor: 'transparent' }}
    >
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
        className="relative block outline-none"
        style={{ touchAction: 'pan-y' }}
      />
    </div>
  )
}
