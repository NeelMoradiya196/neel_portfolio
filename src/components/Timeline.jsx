import { useEffect, useRef, useState } from 'react'
import ScrollReveal from './ScrollReveal'

const events = [
  {
    period: 'Ongoing',
    kind: 'Research & development',
    live: true,
    title: 'Product Development & Research',
    org: 'IoT wearable healthcare solution, with KJ Somaiya School of Physiotherapy',
    summary:
      'Contributing to the development of an IoT-based wearable healthcare solution in collaboration with KJ Somaiya School of Physiotherapy.',
    bullets: [
      'Designed to monitor injury recovery and track patient progress.',
      'Supports rehabilitation for athletes and individuals with musculoskeletal injuries.',
    ],
  },
  {
    period: 'Sep 2026 - Present',
    kind: 'IEEE, KJSIT',
    title: 'Head of Organising Team',
    org: "Renaissance '25, KJSIT's annual tech fest",
    summary:
      'Leading the organising team of the IEEE (Institute of Electrical and Electronics Engineers) student committee at our college.',
    bullets: [],
  },
  {
    period: 'Aug 2025 - Sep 2026',
    kind: 'CSI, KJSIT',
    title: 'Organising Team Member',
    org: "Renaissance '25, KJSIT's annual tech fest",
    summary:
      'Part of the organising team of the Computer Society of India (CSI) student committee at our college.',
    bullets: [
      'Organised technical workshops, coding hackathons and industry guest lectures to grow campus tech culture.',
      'Worked with cross-functional teams on event logistics, promotion and technical setup for hundreds of participants.',
    ],
  },
  {
    period: 'Sep 2025 - Oct 2025',
    kind: 'Internship',
    title: 'Data Science Intern',
    org: 'Skillcraft Technology',
    summary: 'Worked on real-world data analysis and predictive modelling as a Data Science intern.',
    bullets: [
      'Engineered data preprocessing pipelines and ran exploratory data analysis (EDA) to extract actionable insights.',
      'Developed, trained and optimized predictive machine learning models using Python, Pandas and Scikit-learn.',
    ],
  },
]

// Vertical centre of a dot, measured from the top of its row (mt-1.5 + half of size-3.5)
const DOT_CENTER = 13

function TimelineItem({ event, active, itemRef }) {
  return (
    <div
      ref={itemRef}
      className={`relative grid grid-cols-[2rem_1fr] gap-3 sm:gap-4 pb-12 last:pb-0 ${active ? 'is-shown' : ''}`}
    >
      {/* Dot (the line itself is drawn once for the whole list) */}
      <div className="flex justify-center">
        <div className="timeline-dot relative z-10 size-3.5 rounded-full border-2 border-[var(--color-line)] bg-[var(--color-paper)] mt-1.5 shrink-0" />
      </div>

      {/* Three columns: when / what / details */}
      <div className="grid md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.1fr)_minmax(0,1.6fr)] gap-x-10 gap-y-3">
        {/* When */}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-mono text-[var(--color-ink)]">{event.period}</span>
            {event.live && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 text-[11px] font-mono text-emerald-500">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Live
              </span>
            )}
          </div>
          <p className="text-sm text-[var(--color-muted)] mt-1">{event.kind}</p>
        </div>

        {/* What */}
        <div>
          <h3 className="text-lg md:text-xl font-semibold tracking-tight">{event.title}</h3>
          <p className="text-sm md:text-base text-[var(--color-accent)] mt-1 leading-snug">
            {event.org}
          </p>
        </div>

        {/* Details */}
        <div>
          <p className="text-sm md:text-base text-[var(--color-ink)] leading-relaxed">
            {event.summary}
          </p>
          {event.bullets.length > 0 && (
            <ul className="mt-3 space-y-2">
              {event.bullets.map((b) => (
                <li
                  key={b}
                  className="relative pl-5 text-sm md:text-base text-[var(--color-muted)] leading-relaxed"
                >
                  <span className="absolute left-0 top-[0.6em] size-1.5 rounded-full bg-[var(--color-accent)] opacity-80" />
                  {b}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Timeline() {
  const wrapRef = useRef(null)
  const itemRefs = useRef([])
  const [offsets, setOffsets] = useState([])
  const [raw, setRaw] = useState(-1)

  useEffect(() => {
    let raf = 0

    const update = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const wrap = wrapRef.current
        if (!wrap) return
        const top = wrap.getBoundingClientRect().top
        // The line fills down to a point 60% of the way down the screen
        setRaw(window.innerHeight * 0.6 - (top + DOT_CENTER))
      })
    }

    const measure = () => {
      setOffsets(itemRefs.current.map((el) => (el ? el.offsetTop : 0)))
      update()
    }

    measure()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', measure)
    const ro = new ResizeObserver(measure)
    if (wrapRef.current) ro.observe(wrapRef.current)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', measure)
      ro.disconnect()
    }
  }, [])

  const trackHeight = offsets.length ? offsets[offsets.length - 1] : 0
  const fill = Math.min(Math.max(raw, 0), trackHeight)

  return (
    <section id="experience" className="py-10 md:py-12">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <ScrollReveal>
          <h2 className="text-3xl md:text-5xl font-semibold tracking-tight">Experience</h2>
        </ScrollReveal>

        <div ref={wrapRef} className="relative mt-10">
          {/* Line: grey track + blue fill that grows as you scroll */}
          <div
            aria-hidden="true"
            className="absolute w-px bg-[var(--color-line)]"
            style={{ left: 'calc(1rem - 0.5px)', top: DOT_CENTER, height: trackHeight }}
          >
            <div
              className="w-full bg-[var(--color-accent)]"
              style={{ height: fill, boxShadow: '0 0 10px #38bdf8b3' }}
            />
          </div>

          {events.map((event, i) => (
            <TimelineItem
              key={event.title + event.period}
              event={event}
              active={raw >= (offsets[i] ?? Infinity)}
              itemRef={(el) => (itemRefs.current[i] = el)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
