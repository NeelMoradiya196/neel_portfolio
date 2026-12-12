import GlassOrb from './GlassOrb'
import {
  ArrowRight,
  GithubLogo,
  LinkedinLogo,
  EnvelopeSimple,
  FileText,
} from '@phosphor-icons/react'

const GITHUB_URL = 'https://github.com/NeelMoradiya196'
const LINKEDIN_URL = 'https://www.linkedin.com/in/neel-moradiya-8745492a3'
const EMAIL = 'moradiyaneel408@gmail.com'

const socials = [
  { label: 'GitHub', href: GITHUB_URL, icon: GithubLogo, external: true },
  { label: 'LinkedIn', href: LINKEDIN_URL, icon: LinkedinLogo, external: true },
  { label: 'Email', href: `mailto:${EMAIL}`, icon: EnvelopeSimple, external: false },
  { label: 'Resume', href: '/resume/Neel_Moradiya_Resume.pdf', icon: FileText, external: true },
]

export default function Hero() {
  return (
    <section className="relative min-h-[100dvh] flex items-center overflow-hidden pt-16">
      {/* Stars */}
      <div className="stars absolute inset-0" />

      {/* Meteors */}
      <div className="meteor absolute top-[18%] right-[4%]" style={{ '--len': '120px', animationDelay: '1.2s' }} />
      <div className="meteor absolute top-[32%] right-[-8%]" style={{ '--len': '180px', animationDelay: '3.8s' }} />
      <div className="meteor absolute top-[12%] right-[20%]" style={{ '--len': '100px', animationDelay: '6.5s' }} />

      <div className="max-w-[1240px] mx-auto w-full px-5 sm:px-8 flex flex-col md:flex-row items-center gap-10 md:gap-14">
        {/* Left - Text */}
        <div className="flex-1 order-2 md:order-1">
          {/* Eyebrow */}
          <p
            className="appear text-xs sm:text-sm font-mono uppercase tracking-[0.25em] text-[var(--color-muted)] mb-5"
          >
            B.Tech IT - KJ Somaiya Institute of Technology
          </p>

          {/* Headline */}
          <h1 className="text-[clamp(3.25rem,10vw,8.5rem)] font-semibold tracking-[-0.05em] leading-[0.86] flex flex-wrap gap-x-[0.22em]">
            <span className="mask-word basis-full mb-4 sm:mb-5">
              <span
                className="hero-word text-[clamp(1.5rem,3.4vw,2.75rem)] font-medium tracking-[-0.02em] leading-[1.15] text-[var(--color-accent)]"
                style={{ '--w': 0 }}
              >
                Hi, I&rsquo;m
              </span>
            </span>
            <span className="mask-word">
              <span className="hero-word" style={{ '--w': 1 }}>Neel</span>
            </span>
            <span className="mask-word">
              <span className="hero-word" style={{ '--w': 2 }}>Moradiya</span>
            </span>
          </h1>

          {/* Subtext */}
          <p
            className="rise mt-6 text-base sm:text-lg text-[var(--color-muted)] leading-relaxed max-w-[58ch]"
            style={{ '--i': 2 }}
          >
            Pre-Final Year @ KJSIT | Information Technology | Data Science | Python, ML
          </p>

          {/* CTAs */}
          <div className="rise flex flex-wrap gap-3 mt-8" style={{ '--i': 3 }}>
            <a
              href="#projects"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full
                         bg-[var(--color-accent)] text-[var(--color-paper)] font-medium
                         hover:opacity-90 transition-opacity active:scale-[0.98]"
            >
              Explore My Work
              <ArrowRight size={18} weight="bold" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full
                         border border-[var(--color-line)] text-[var(--color-ink)] font-medium
                         hover:border-[var(--color-accent)] transition-colors active:scale-[0.98]"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping motion-reduce:hidden" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>
              Open to internships in Data Science &amp; ML
            </a>
          </div>

          {/* Social icons */}
          <div className="rise flex items-center gap-3 mt-6" style={{ '--i': 4 }}>
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                title={s.label}
                aria-label={s.label}
                target={s.external ? '_blank' : undefined}
                rel={s.external ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center justify-center w-11 h-11 rounded-full
                           border border-[var(--color-line)] text-[var(--color-muted)]
                           hover:text-[var(--color-accent)] hover:border-[var(--color-accent)]
                           transition-colors active:scale-[0.96]"
              >
                <s.icon size={20} weight="regular" />
              </a>
            ))}
          </div>
        </div>

        {/* Right - Orb */}
        <div className="flex-shrink-0 order-1 md:order-2">
          <GlassOrb />
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50 motion-reduce:hidden">
        <div className="w-px h-8 overflow-hidden">
          <div className="w-px h-3 bg-[var(--color-accent)] scroll-line" />
        </div>
      </div>
    </section>
  )
}
