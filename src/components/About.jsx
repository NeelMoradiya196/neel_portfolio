import ScrollReveal from './ScrollReveal'
import { GraduationCap, Brain, TreeStructure } from '@phosphor-icons/react'

const highlights = [
  { icon: GraduationCap, label: 'Pre-Final Year B.Tech IT', detail: 'KJ Somaiya Institute of Technology' },
  { icon: Brain, label: 'Data Science, ML & AI', detail: 'Python, EDA, Predictive Modeling' },
  { icon: TreeStructure, label: 'Python & ML Pipelines', detail: 'Pandas, NumPy, PyTorch, TensorFlow' },
]

export default function About() {
  return (
    <section id="about" className="py-10 md:py-12">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <ScrollReveal>
          <h2 className="text-3xl md:text-5xl font-semibold tracking-tight">About</h2>
        </ScrollReveal>

        <div className="mt-10 grid md:grid-cols-12 gap-10 md:gap-14">
          {/* Bio */}
          <ScrollReveal delay={1} className="md:col-span-7">
            <p className="text-base md:text-lg text-[var(--color-muted)] leading-relaxed max-w-[62ch]">
              I am a Pre-Final Year Information Technology undergraduate at KJ Somaiya Institute of
              Technology, with a focus on Data Science, Machine Learning, and Artificial
              Intelligence. My technical experience includes Python programming, data analysis,
              data preprocessing, exploratory data analysis, machine learning model development,
              and application development.
            </p>
            <p className="mt-4 text-base md:text-lg text-[var(--color-muted)] leading-relaxed max-w-[62ch]">
              Through academic projects and internship experience, I have applied these skills to
              real-world datasets, developed predictive models, and implemented technology-driven
              solutions. I bring a strong foundation in analytical problem-solving, technical
              implementation, and collaborative development.
            </p>
          </ScrollReveal>

          {/* Highlight cards */}
          <div className="md:col-span-5 grid grid-cols-2 gap-3">
            {highlights.map((h, i) => (
              <ScrollReveal
                key={h.label}
                delay={i + 2}
                className={`glass-panel rounded-2xl p-5 flex flex-col gap-3 ${
                  highlights.length % 2 === 1 && i === highlights.length - 1 ? 'col-span-2' : ''
                }`}
              >
                <h.icon size={24} weight="duotone" className="text-[var(--color-accent)]" />
                <div>
                  <p className="text-sm font-semibold">{h.label}</p>
                  <p className="text-xs text-[var(--color-muted)] mt-0.5">{h.detail}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
