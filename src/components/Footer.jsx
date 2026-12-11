import { ArrowUp } from '@phosphor-icons/react'

export default function Footer() {
  return (
    <footer className="border-t border-[var(--color-line)] py-12">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <p className="text-lg md:text-xl font-semibold tracking-tight">Neel Moradiya</p>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Pre-Final Year B.Tech IT &middot; KJ Somaiya Institute of Technology &middot; Mumbai, India
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-2 self-start sm:self-auto px-5 py-3 rounded-full
                       border border-[var(--color-line)] text-sm font-medium text-[var(--color-ink)]
                       hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]
                       transition-colors active:scale-[0.98]"
          >
            Back to top
            <ArrowUp size={16} weight="bold" />
          </button>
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
