import { EXPERIENCE_LEVELS } from '../data/internships.js'

function normalizeSkill(skill) {
  return skill.trim().toLowerCase()
}

export function normalizeWeights(weights) {
  const entries = Object.entries(weights)
  const total = entries.reduce((sum, [, value]) => sum + Math.max(0, Number(value) || 0), 0)
  if (total === 0) {
    return {
      skills: 0.4,
      domain: 0.25,
      education: 0.15,
      location: 0.1,
      experience: 0.1,
    }
  }
  return Object.fromEntries(entries.map(([key, value]) => [key, Math.max(0, Number(value) || 0) / total]))
}

export function scoreInternship(internship, profile, weights) {
  const normalizedWeights = normalizeWeights(weights)

  // 1. Skills
  const userSkillSet = new Set(profile.skills.map(normalizeSkill))
  const matchedSkills = []
  const missingSkills = []
  for (const skill of internship.requiredSkills) {
    if (userSkillSet.has(normalizeSkill(skill))) {
      matchedSkills.push(skill)
    } else {
      missingSkills.push(skill)
    }
  }
  const skillsScore =
    internship.requiredSkills.length === 0
      ? 1
      : matchedSkills.length / internship.requiredSkills.length
  const skillsReason =
    missingSkills.length === 0
      ? `You already have all ${matchedSkills.length} required skills.`
      : `You have ${matchedSkills.length} of ${internship.requiredSkills.length} required skills.`

  // 2. Domain & interests
  let domainScore = 0.25
  let domainReason = `${internship.domain} is outside your selected domains.`
  if (profile.domains.includes(internship.domain)) {
    domainScore = 1
    domainReason = `Directly matches your preferred domain (${internship.domain}).`
  } else if (internship.relatedDomains.some((d) => profile.domains.includes(d))) {
    domainScore = 0.72
    const overlap = internship.relatedDomains.filter((d) => profile.domains.includes(d)).join(', ')
    domainReason = `Closely related to your interest in ${overlap}.`
  }

  // 3. Education
  const degreeMatch =
    internship.preferredDegrees.includes('Any') || internship.preferredDegrees.includes(profile.degree)
  const deptMatch = internship.preferredDepartments.includes(profile.department)
  let educationScore = 0.45
  let educationReason = `Prefers ${internship.preferredDepartments.slice(0, 2).join(' or ')}.`
  if (degreeMatch && deptMatch) {
    educationScore = 1
    educationReason = `Your ${profile.degree} in ${profile.department} matches what's preferred.`
  } else if (degreeMatch || deptMatch) {
    educationScore = 0.75
    educationReason = degreeMatch
      ? `Degree matches; ${internship.preferredDepartments[0]} is typically preferred.`
      : `Department aligns well with this role.`
  }

  // 4. Location
  let locationScore = 0.35
  let locationReason = `Located in ${internship.location} (on-site).`
  if (internship.location === profile.location) {
    locationScore = 1
    locationReason = `Matches your preferred city (${internship.location}).`
  } else if (profile.location === 'Remote' && internship.remote) {
    locationScore = 1
    locationReason = 'Available remotely as preferred.'
  } else if (internship.remote && profile.openToRemote) {
    locationScore = 0.9
    locationReason = `Remote-friendly option (${internship.location} base).`
  } else if (internship.remote) {
    locationScore = 0.7
    locationReason = `Offers remote flexibility (${internship.location}).`
  }

  // 5. Experience
  const userIdx = EXPERIENCE_LEVELS.indexOf(profile.experience)
  const roleIdx = EXPERIENCE_LEVELS.indexOf(internship.experienceLevel)
  const diff = userIdx - roleIdx
  let experienceScore = 1
  let experienceReason = `Fits your ${profile.experience.toLowerCase()} experience level.`
  if (diff === 0) {
    experienceScore = 1
  } else if (diff > 0) {
    experienceScore = 0.9
    experienceReason = `Role is ${internship.experienceLevel.toLowerCase()}-level; you exceed the baseline.`
  } else if (diff === -1) {
    experienceScore = 0.65
    experienceReason = `Prefers ${internship.experienceLevel.toLowerCase()} experience (slight stretch).`
  } else {
    experienceScore = 0.35
    experienceReason = `Targets ${internship.experienceLevel.toLowerCase()} experience.`
  }

  const factors = [
    {
      key: 'skills',
      label: 'Skills',
      score: Math.round(skillsScore * 100),
      weight: Math.round(normalizedWeights.skills * 100),
      contribution: skillsScore * normalizedWeights.skills * 100,
      reason: skillsReason,
    },
    {
      key: 'domain',
      label: 'Domain & interests',
      score: Math.round(domainScore * 100),
      weight: Math.round(normalizedWeights.domain * 100),
      contribution: domainScore * normalizedWeights.domain * 100,
      reason: domainReason,
    },
    {
      key: 'education',
      label: 'Education',
      score: Math.round(educationScore * 100),
      weight: Math.round(normalizedWeights.education * 100),
      contribution: educationScore * normalizedWeights.education * 100,
      reason: educationReason,
    },
    {
      key: 'location',
      label: 'Location',
      score: Math.round(locationScore * 100),
      weight: Math.round(normalizedWeights.location * 100),
      contribution: locationScore * normalizedWeights.location * 100,
      reason: locationReason,
    },
    {
      key: 'experience',
      label: 'Experience',
      score: Math.round(experienceScore * 100),
      weight: Math.round(normalizedWeights.experience * 100),
      contribution: experienceScore * normalizedWeights.experience * 100,
      reason: experienceReason,
    },
  ]

  const totalScore = Math.round(
    (skillsScore * normalizedWeights.skills +
      domainScore * normalizedWeights.domain +
      educationScore * normalizedWeights.education +
      locationScore * normalizedWeights.location +
      experienceScore * normalizedWeights.experience) *
      100,
  )

  const strongFactors = factors
    .filter((f) => f.key !== 'skills' && f.score >= 85)
    .map((f) => f.label.toLowerCase())

  let explanation = ''
  if (missingSkills.length === 0 && strongFactors.length >= 3) {
    explanation = `Strong fit across skills, ${strongFactors.slice(0, -1).join(', ')} and ${strongFactors[strongFactors.length - 1]}.`
  } else if (missingSkills.length > 0 && strongFactors.length >= 2) {
    const missingCount =
      missingSkills.length === 1 ? 'one missing skill' : `the ${missingSkills.length} missing skills`
    explanation = `Your ${strongFactors.slice(0, -1).join(', ')} and ${strongFactors[strongFactors.length - 1]} align well. Learning ${missingCount} would make this a stronger fit.`
  } else if (missingSkills.length > 0) {
    explanation = `Building ${missingSkills.slice(0, 2).join(' and ')} would meaningfully boost your fit for this ${internship.domain} role.`
  } else {
    explanation = `You meet the required skills. Check the factor breakdown below for domain, location, and level fit.`
  }

  return {
    internship,
    totalScore,
    matchedSkills,
    missingSkills,
    factors,
    explanation,
  }
}
