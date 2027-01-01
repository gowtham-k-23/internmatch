import { ArrowRight } from 'lucide-react'
import Header from './Header.jsx'
import MatchRing from './MatchRing.jsx'
import SkillPill from './SkillPill.jsx'
import { WEIGHT_META, DEFAULT_WEIGHTS } from '../data/internships.js'

export default function LandingPage({ onOpenDashboard }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header
        onLogoClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        actionLabel="Sign in"
        onActionClick={onOpenDashboard}
      />

      <main className="max-w-5xl mx-auto px-6 sm:px-10 pt-10 sm:pt-16 pb-24">
        {/* Hero */}
        <section className="max-w-3xl">
          <h1 className="font-display text-5xl sm:text-7xl leading-[1.02] tracking-tight text-foreground">
            Apply to the right internships,{' '}
            <em className="italic text-success font-normal">not every one.</em>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-xl leading-relaxed">
            Tell us your skills, interests and education. See how well each internship fits,
            why, and what to learn next.
          </p>

          <div className="mt-9">
            <button
              type="button"
              onClick={onOpenDashboard}
              className="inline-flex items-center gap-2.5 rounded-full bg-primary px-6 py-3.5 text-sm sm:text-base font-semibold text-primary-foreground shadow-sm hover:opacity-92 transition-opacity"
            >
              <span>Find my matches</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Example result card */}
        <section className="mt-16 sm:mt-20 max-w-2xl">
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-card">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Example result
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl leading-tight text-foreground">
                  Python Developer Intern
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  ABC Technologies · Hyderabad
                </p>
              </div>
              <MatchRing score={80} size={82} strokeWidth={6} />
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">
                  You have
                </p>
                <div className="flex flex-wrap gap-2">
                  <SkillPill label="Python" variant="have" />
                  <SkillPill label="SQL" variant="have" />
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">
                  To learn
                </p>
                <div className="flex flex-wrap gap-2">
                  <SkillPill label="Machine Learning" variant="learn" />
                  <SkillPill label="TensorFlow" variant="learn" />
                </div>
              </div>
            </div>

            <p className="mt-6 pt-5 border-t border-border text-sm text-muted-foreground leading-relaxed">
              Your education, preferred domain, location and experience align well. Learning
              the two missing skills would make this a stronger fit.
            </p>
          </div>
        </section>

        {/* Scoring breakdown */}
        <section className="mt-24 sm:mt-32">
          <h2 className="font-display text-4xl sm:text-5xl leading-tight text-foreground">
            A score you can take apart.
          </h2>
          <p className="mt-3 text-base text-muted-foreground max-w-lg leading-relaxed">
            Every percentage is built from five weighted factors. These are the default weights.
          </p>

          <div className="mt-10 divide-y divide-border border-t border-b border-border">
            {WEIGHT_META.map((factor) => (
              <div
                key={factor.key}
                className="py-6 grid grid-cols-1 sm:grid-cols-12 items-baseline gap-2 sm:gap-6"
              >
                <div className="sm:col-span-2 font-display text-4xl text-success">
                  {DEFAULT_WEIGHTS[factor.key]}%
                </div>
                <div className="sm:col-span-3 text-sm font-semibold text-foreground">
                  {factor.label}
                </div>
                <div className="sm:col-span-7 text-sm text-muted-foreground leading-relaxed">
                  {factor.description}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
