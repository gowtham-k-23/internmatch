# InternMatch — Explainable Internship Recommendations

A clean, standalone React + Vite + Tailwind CSS implementation of **InternMatch**, modeled after the visual design and explainable five-factor matching experience of [`monumental-match-point-path.base44.app`](https://monumental-match-point-path.base44.app).

> **Note:** Because a deployed Base44 URL only exposes compiled frontend assets (and `/dashboard` is gated behind Base44 login), this repository is a clean, readable standalone frontend rebuild. Profile preferences, custom factor weights, and saved internships persist locally in `localStorage`. If you own the original Base44 project and need its original backend entities/functions, you can also export or connect GitHub directly from Base44 under **More actions → Git connection**.

## Features

- **Landing page** featuring the warm editorial design (`Instrument Serif` + `Manrope`), exact HSL color palette, example `80%` match card, and five-factor scoring breakdown.
- **Interactive matching dashboard** (`#/dashboard`):
  - Editable student profile: skills, preferred domains, degree & department, preferred location/remote, and experience level.
  - Live-adjustable scoring weights for **Skills (40%)**, **Domain & interests (25%)**, **Education (15%)**, **Location (10%)**, and **Experience (10%)**.
  - Explainable match score ring, **You have** / **To learn** skill gap pills, natural-language explanation, and expandable factor-by-factor score breakdown for each internship.
  - Filtering by search query, domain, location/remote, minimum score, and saved/bookmarked internships.
- **Client-side persistence** using `localStorage` (no backend or API keys required).

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Project Structure

```text
src/
├── components/
│   ├── Header.jsx            # Top navigation header
│   ├── InternshipCard.jsx    # Explainable match card with expandable breakdown
│   ├── LandingPage.jsx       # Hero, example match card, and scoring weights
│   ├── MatchRing.jsx         # Circular SVG match percentage ring
│   ├── Dashboard.jsx         # Interactive profile, weights, filters & matches
│   └── SkillPill.jsx         # "You have" and "To learn" skill badges
├── data/
│   └── internships.js        # Default weights, sample profile, and internship dataset
├── utils/
│   └── scoring.js            # Five-factor explainable scoring & summary generator
├── App.jsx                   # Hash-based routing between / and #/dashboard
├── index.css                 # CSS :root HSL design tokens and base styles
└── main.jsx                  # Entry point
```
