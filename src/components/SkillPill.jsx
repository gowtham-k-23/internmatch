import { Check, Plus } from 'lucide-react'

export default function SkillPill({ label, variant = 'have', onClick }) {
  const isHave = variant === 'have'
  const baseClass =
    'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors'
  const variantClass = isHave
    ? 'border border-success/20 bg-success/10 text-success'
    : 'border border-dashed border-warning/50 bg-warning/5 text-warning'

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={isHave ? 'Matched skill' : 'Click to add to your skills'}
        className={`${baseClass} ${variantClass} hover:opacity-80`}
      >
        {isHave ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
        <span>{label}</span>
      </button>
    )
  }

  return (
    <span className={`${baseClass} ${variantClass}`}>
      {isHave ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
      <span>{label}</span>
    </span>
  )
}
