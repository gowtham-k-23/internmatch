import { useEffect, useMemo, useState } from 'react'
import { Plus, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react'
import Header from './Header.jsx'
import InternshipCard from './InternshipCard.jsx'
import {
  DEFAULT_PROFILE,
  DEFAULT_WEIGHTS,
  DEGREE_OPTIONS,
  DEPARTMENT_OPTIONS,
  DOMAIN_OPTIONS,
  EXPERIENCE_LEVELS,
  INTERNSHIPS,
  LOCATION_OPTIONS,
  SKILL_SUGGESTIONS,
  WEIGHT_META,
} from '../data/internships.js'
import { normalizeWeights, scoreInternship } from '../utils/scoring.js'

const STORAGE_KEYS = {
  profile: 'internmatch_profile_v1',
  weights: 'internmatch_weights_v1',
  saved: 'internmatch_saved_v1',
}

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export default function Dashboard({ onNavigateHome }) {
  const [profile, setProfile] = useState(() => loadJson(STORAGE_KEYS.profile, DEFAULT_PROFILE))
  const [weights, setWeights] = useState(() => loadJson(STORAGE_KEYS.weights, DEFAULT_WEIGHTS))
  const [savedIds, setSavedIds] = useState(() => loadJson(STORAGE_KEYS.saved, []))

  const [skillInput, setSkillInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [domainFilter, setDomainFilter] = useState('All')
  const [locationFilter, setLocationFilter] = useState('All')
  const [minScore, setMinScore] = useState(0)
  const [showSavedOnly, setShowSavedOnly] = useState(false)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile))
  }, [profile])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.weights, JSON.stringify(weights))
  }, [weights])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedIds))
  }, [savedIds])

  const normalizedWeights = useMemo(() => normalizeWeights(weights), [weights])

  const scoredResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return INTERNSHIPS.map((internship) => scoreInternship(internship, profile, weights))
      .filter((item) => {
        if (showSavedOnly && !savedIds.includes(item.internship.id)) return false
        if (domainFilter !== 'All' && item.internship.domain !== domainFilter) return false
        if (locationFilter === 'Remote' && !item.internship.remote) return false
        if (
          locationFilter !== 'All' &&
          locationFilter !== 'Remote' &&
          item.internship.location !== locationFilter
        ) {
          return false
        }
        if (item.totalScore < minScore) return false
        if (query) {
          const hay = [
            item.internship.title,
            item.internship.company,
            item.internship.domain,
            item.internship.location,
            ...item.internship.requiredSkills,
          ]
            .join(' ')
            .toLowerCase()
          if (!hay.includes(query)) return false
        }
        return true
      })
      .sort((a, b) => b.totalScore - a.totalScore)
  }, [profile, weights, searchQuery, domainFilter, locationFilter, minScore, showSavedOnly, savedIds])

  const addSkill = (rawSkill) => {
    const cleaned = rawSkill.trim()
    if (!cleaned) return
    const exists = profile.skills.some((s) => s.toLowerCase() === cleaned.toLowerCase())
    if (!exists) {
      setProfile((prev) => ({ ...prev, skills: [...prev.skills, cleaned] }))
    }
    setSkillInput('')
  }

  const removeSkill = (skillToRemove) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }))
  }

  const toggleDomain = (domain) => {
    setProfile((prev) => {
      const has = prev.domains.includes(domain)
      if (has && prev.domains.length === 1) return prev
      return {
        ...prev,
        domains: has ? prev.domains.filter((d) => d !== domain) : [...prev.domains, domain],
      }
    })
  }

  const toggleSave = (id) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const resetWeights = () => setWeights(DEFAULT_WEIGHTS)
  const resetProfile = () => setProfile(DEFAULT_PROFILE)

  const averageScore =
    scoredResults.length > 0
      ? Math.round(scoredResults.reduce((acc, r) => acc + r.totalScore, 0) / scoredResults.length)
      : 0

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header
        onLogoClick={onNavigateHome}
        actionLabel="Overview"
        onActionClick={onNavigateHome}
      />

      <main className="max-w-6xl mx-auto px-6 sm:px-10 pt-4 pb-20">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Matching dashboard · Local demo mode
            </p>
            <h1 className="mt-1 font-display text-4xl sm:text-5xl leading-tight text-foreground">
              Your internship matches
            </h1>
          </div>

          <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground">
            <span className="rounded-full border border-border bg-card px-3.5 py-1.5">
              <strong className="text-foreground">{scoredResults.length}</strong> roles shown
            </span>
            <span className="rounded-full border border-border bg-card px-3.5 py-1.5">
              Avg fit <strong className="text-success">{averageScore}%</strong>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left column: Profile & Weights */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Profile */}
            <section className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-2xl text-foreground">Your profile</h2>
                <button
                  type="button"
                  onClick={resetProfile}
                  className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>

              {/* Skills */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Skills
                </label>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    addSkill(skillInput)
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    placeholder="Add a skill (e.g. React)"
                    list="skill-suggestions"
                    className="flex-1 rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/25"
                  />
                  <datalist id="skill-suggestions">
                    {SKILL_SUGGESTIONS.map((s) => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                  <button
                    type="submit"
                    aria-label="Add skill"
                    className="rounded-xl bg-primary px-3 py-2 text-primary-foreground hover:opacity-90 transition-opacity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </form>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {profile.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 rounded-full border border-success/20 bg-success/10 px-2.5 py-1 text-xs font-semibold text-success"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        aria-label={`Remove ${skill}`}
                        className="hover:opacity-70"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Preferred Domains */}
              <div className="mt-5 space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Interests & domains
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {DOMAIN_OPTIONS.map((domain) => {
                    const active = profile.domains.includes(domain)
                    return (
                      <button
                        key={domain}
                        type="button"
                        onClick={() => toggleDomain(domain)}
                        className={`rounded-full px-2.5 py-1 text-xs font-medium border transition-colors ${
                          active
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-background text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {domain}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Education */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                    Degree
                  </label>
                  <select
                    value={profile.degree}
                    onChange={(e) => setProfile((prev) => ({ ...prev, degree: e.target.value }))}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25"
                  >
                    {DEGREE_OPTIONS.map((deg) => (
                      <option key={deg} value={deg}>
                        {deg}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                    Level
                  </label>
                  <select
                    value={profile.experience}
                    onChange={(e) => setProfile((prev) => ({ ...prev, experience: e.target.value }))}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25"
                  >
                    {EXPERIENCE_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Department
                </label>
                <select
                  value={profile.department}
                  onChange={(e) => setProfile((prev) => ({ ...prev, department: e.target.value }))}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25"
                >
                  {DEPARTMENT_OPTIONS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              {/* Location */}
              <div className="mt-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Preferred city
                </label>
                <select
                  value={profile.location}
                  onChange={(e) => setProfile((prev) => ({ ...prev, location: e.target.value }))}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25"
                >
                  {LOCATION_OPTIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
                <label className="mt-2.5 flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={profile.openToRemote}
                    onChange={(e) =>
                      setProfile((prev) => ({ ...prev, openToRemote: e.target.checked }))
                    }
                    className="rounded border-border accent-[hsl(var(--primary))]"
                  />
                  Also open to remote-friendly internships
                </label>
              </div>
            </section>

            {/* Adjustable weights */}
            <section className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-card">
              <div className="flex items-center justify-between mb-1">
                <h2 className="font-display text-2xl text-foreground flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-success" />
                  Scoring weights
                </h2>
                <button
                  type="button"
                  onClick={resetWeights}
                  className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Defaults
                </button>
              </div>
              <p className="text-xs text-muted-foreground mb-4">
                Drag sliders to re-rank roles. Percentages auto-normalize to 100%.
              </p>

              <div className="space-y-3.5">
                {WEIGHT_META.map((factor) => {
                  const pct = Math.round(normalizedWeights[factor.key] * 100)
                  return (
                    <div key={factor.key}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-medium text-foreground">{factor.label}</span>
                        <span className="font-semibold text-success">{pct}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={weights[factor.key]}
                        onChange={(e) =>
                          setWeights((prev) => ({
                            ...prev,
                            [factor.key]: Number(e.target.value),
                          }))
                        }
                        className="weight-slider w-full"
                      />
                    </div>
                  )
                })}
              </div>
            </section>
          </aside>

          {/* Right column: Filters & Match Results */}
          <section className="lg:col-span-8 space-y-5">
            <div className="rounded-2xl border border-border bg-card p-4 flex flex-col sm:flex-row gap-3 flex-wrap">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search roles, companies, or skills..."
                  className="w-full rounded-xl border border-border bg-background pl-9 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/25"
                />
              </div>

              <select
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value)}
                className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25"
              >
                <option value="All">All domains</option>
                {DOMAIN_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25"
              >
                <option value="All">All locations</option>
                {LOCATION_OPTIONS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>

              <select
                value={minScore}
                onChange={(e) => setMinScore(Number(e.target.value))}
                className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25"
              >
                <option value={0}>Any score</option>
                <option value={50}>50%+ match</option>
                <option value={70}>70%+ match</option>
                <option value={80}>80%+ match</option>
              </select>

              <button
                type="button"
                onClick={() => setShowSavedOnly((prev) => !prev)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  showSavedOnly
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background text-foreground hover:bg-secondary/70'
                }`}
              >
                Saved ({savedIds.length})
              </button>
            </div>

            {scoredResults.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border bg-card/60 p-10 text-center">
                <p className="font-display text-2xl text-foreground">No matching internships found</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Try lowering the minimum match score or clearing your search filters.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('')
                    setDomainFilter('All')
                    setLocationFilter('All')
                    setMinScore(0)
                    setShowSavedOnly(false)
                  }}
                  className="mt-4 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {scoredResults.map((result) => (
                  <InternshipCard
                    key={result.internship.id}
                    result={result}
                    isSaved={savedIds.includes(result.internship.id)}
                    onToggleSave={toggleSave}
                    onAddSkill={addSkill}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
