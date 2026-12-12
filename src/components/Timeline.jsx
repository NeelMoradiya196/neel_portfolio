import ScrollReveal from './ScrollReveal'
import { useInView } from '../hooks/useInView'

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

function TimelineItem({ event }) {
  const [ref, isInView] = useInView()

  return (
    <div
      ref={ref}
      className={`relative grid grid-cols-[2rem_1fr] gap-3 sm:gap-4 pb-12 last:pb-0 ${isInView ? 'is-shown' : ''}`}
    >
      {/* Dot + Line */}
      <div className="flex flex-col items-center">
        <div className="timeline-dot size-3.5 rounded-full border-2 border-[var(--color-line)] bg-[var(--color-paper)] mt-1.5 shrink-0" />
        <div className="w-px flex-1 bg-[var(--color-line)] mt-2" />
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
  return (
    <section id="experience" className="py-10 md:py-12">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <ScrollReveal>
          <h2 className="text-3xl md:text-5xl font-semibold tracking-tight">Experience</h2>
        </ScrollReveal>

        <div className="mt-10">
          {events.map((event) => (
            <TimelineItem key={event.title + event.period} event={event} />
          ))}
        </div>
      </div>
    </section>
  )
}
