export default function Header({ onLogoClick, actionLabel, onActionClick }) {
  return (
    <header className="w-full max-w-6xl mx-auto px-6 sm:px-10 py-6 flex items-center justify-between">
      <button
        type="button"
        onClick={onLogoClick}
        className="font-display text-2xl sm:text-3xl tracking-tight text-foreground hover:opacity-80 transition-opacity"
      >
        InternMatch
      </button>

      {actionLabel && onActionClick && (
        <button
          type="button"
          onClick={onActionClick}
          className="rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground hover:border-primary/40 hover:bg-secondary/60 transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </header>
  )
}
