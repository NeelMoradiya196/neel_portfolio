import { EnvelopeSimple, LinkedinLogo, GithubLogo } from '@phosphor-icons/react'

const EMAIL = 'moradiyaneel408@gmail.com'
const LINKEDIN_URL = 'https://www.linkedin.com/in/neel-moradiya-8745492a3'
const GITHUB_URL = 'https://github.com/NeelMoradiya196'

const iconLink =
  'inline-flex items-center justify-center w-11 h-11 rounded-full border border-[var(--color-line)] ' +
  'text-[var(--color-muted)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent)] ' +
  'transition-colors active:scale-[0.96]'

export default function Footer() {
  return (
    <footer className="border-t border-[var(--color-line)] py-12">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-lg md:text-xl font-semibold tracking-tight">
              Open to internships in Data Science &amp; ML.
            </p>
            <p className="mt-1 text-sm text-[var(--color-muted)]">Let&rsquo;s connect.</p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={`mailto:${EMAIL}`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full
                         bg-[var(--color-accent)] text-[var(--color-paper)] font-medium text-sm
                         hover:opacity-90 transition-opacity active:scale-[0.98]"
            >
              <EnvelopeSimple size={18} weight="bold" />
              Email me
            </a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className={iconLink}
            >
              <LinkedinLogo size={20} />
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              title="GitHub"
              className={iconLink}
            >
              <GithubLogo size={20} />
            </a>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--color-line)] flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs font-mono text-[var(--color-muted)]">
            &copy; 2026 Neel Moradiya
          </p>
          <p className="text-xs font-mono text-[var(--color-muted)]">
            Built with React &amp; Tailwind CSS
          </p>
        </div>
      </div>
    </footer>
  )
}
