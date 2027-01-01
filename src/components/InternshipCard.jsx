import { useState } from 'react'
import { Bookmark, ChevronDown, ChevronUp, MapPin, Clock, Wallet } from 'lucide-react'
import MatchRing from './MatchRing.jsx'
import SkillPill from './SkillPill.jsx'

export default function InternshipCard({
  result,
  isSaved,
  onToggleSave,
  onAddSkill,
}) {
  const [expanded, setExpanded] = useState(false)
  const { internship, totalScore, matchedSkills, missingSkills, factors, explanation } = result

  return (
    <article className="rounded-3xl border border-border bg-card p-6 sm:p-7 shadow-card transition-transform hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {internship.domain}
            </span>
            <span className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              {internship.experienceLevel}
            </span>
          </div>

          <h3 className="font-display text-3xl leading-tight text-foreground">
            {internship.title}
          </h3>

          <p className="mt-1 text-sm font-medium text-muted-foreground">
            {internship.company} · {internship.location}
            {internship.remote && internship.location !== 'Remote' ? ' (Remote option)' : ''}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <MatchRing score={totalScore} size={74} strokeWidth={6} />
          <button
            type="button"
            onClick={() => onToggleSave(internship.id)}
            aria-label={isSaved ? 'Remove bookmark' : 'Save internship'}
            className={`rounded-full border p-2.5 transition-colors ${
              isSaved
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background text-muted-foreground hover:text-foreground hover:border-primary/40'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      <p className="mt-4 text-sm text-foreground/85 leading-relaxed">{internship.summary}</p>

      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            You have
          </p>
          <div className="flex flex-wrap gap-2">
            {matchedSkills.length > 0 ? (
              matchedSkills.map((skill) => <SkillPill key={skill} label={skill} variant="have" />)
            ) : (
              <span className="text-xs text-muted-foreground">No matching skills yet</span>
            )}
          </div>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            To learn
          </p>
          <div className="flex flex-wrap gap-2">
            {missingSkills.length > 0 ? (
              missingSkills.map((skill) => (
                <SkillPill
                  key={skill}
                  label={skill}
                  variant="learn"
                  onClick={() => onAddSkill(skill)}
                />
              ))
            ) : (
              <span className="text-xs font-medium text-success">You meet every listed skill!</span>
            )}
          </div>
        </div>
      </div>

      <p className="mt-5 pt-4 border-t border-border/80 text-sm text-muted-foreground leading-relaxed">
        {explanation}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            {internship.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            {internship.duration}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5" />
            {internship.stipend}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold text-foreground hover:bg-secondary/70 transition-colors"
        >
          <span>{expanded ? 'Hide score breakdown' : 'Why this score?'}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {expanded && (
        <div className="mt-5 rounded-2xl bg-background/80 border border-border/70 p-4 space-y-3.5">
          {factors.map((factor) => (
            <div key={factor.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-foreground">{factor.label}</span>
                  <span className="text-muted-foreground">({factor.weight}% weight)</span>
                </div>
                <span className="font-bold text-foreground">
                  {factor.score}%{' '}
                  <span className="font-normal text-muted-foreground">
                    (+{factor.contribution.toFixed(1)} pts)
                  </span>
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-border/70 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${factor.score}%`,
                    backgroundColor:
                      factor.score >= 80
                        ? 'hsl(var(--success))'
                        : factor.score >= 55
                          ? 'hsl(var(--primary))'
                          : 'hsl(var(--warning))',
                  }}
                />
              </div>
              <p className="text-[11px] text-muted-foreground">{factor.reason}</p>
            </div>
          ))}
        </div>
      )}
    </article>
  )
}
