# English Proficiency Test

A production-quality English proficiency testing website that evaluates users' grammar and sentence-structure proficiency across CEFR levels A1–C2.

## Features

- **50 Questions per Assessment** - Each question presents two similar sentences; select the grammatically correct one
- **15-Second Timer** - Per question with automatic submission on timeout
- **8 Unique Test Versions** - 400 total questions across 8 versions with sequential rotation
- **CEFR Level Coverage** - All six levels (A1, A2, B1, B2, C1, C2) mixed throughout
- **Detailed Results** - CEFR estimate, IELTS band prediction, strengths/weaknesses, personalized recommendations
- **Answer Review** - Educational feedback with explanations for every question
- **Local Data Persistence** - SQLite + IndexedDB for history storage (no accounts required)
- **Privacy-First** - All data stored locally in browser, no tracking
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Free Forever** - No subscriptions, no hidden costs

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Database**: SQLite (sql.js) + IndexedDB persistence
- **Routing**: React Router v6
- **Charts**: Chart.js + react-chartjs-2
- **Styling**: CSS Custom Properties (CSS Variables) with dark mode support
- **Hosting**: GitHub Pages

## Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── Header.tsx
│   ├── Timer.tsx
│   ├── QuestionCard.tsx
│   ├── ProgressBar.tsx
│   ├── CEFRBreakdown.tsx
│   ├── AnswerReview.tsx
│   ├── QuoteDisplay.tsx
│   └── ResultsChart.tsx
├── pages/            # Page components
│   ├── Home.tsx
│   ├── TestIntroduction.tsx
│   ├── Assessment.tsx
│   ├── Results.tsx
│   └── Review.tsx
├── data/
│   ├── quotations.json
│   └── questions/    # 8 test versions (50 questions each)
├── database/         # SQLite + IndexedDB layer
├── services/         # Business logic
│   ├── assessmentEngine.ts
│   ├── questionLoader.ts
│   └── quotationLoader.ts
├── styles/           # Global styles
│   ├── global.css
│   └── components.css
├── types/            # TypeScript definitions
└── utils/            # Utility functions
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open http://localhost:5173

### Build for Production

```bash
npm run build
```

Output in `dist/` folder.

### Preview Production Build

```bash
npm run preview
```

## Deployment to GitHub Pages

1. Push to GitHub repository
2. Enable GitHub Pages in repository settings (source: `gh-pages` branch)
3. The `vite.config.ts` is configured with `base: '/english-proficiency-test/'`
4. Update the base path in `vite.config.ts` to match your repository name
5. GitHub Actions workflow (`.github/workflows/deploy.yml`) handles automatic deployment

## Assessment Details

### Question Format

Each question presents two similar sentences (Option A and Option B) with exactly one grammatically correct answer. The grammatical difference is highlighted.

Example:
- **A.** She has been working here for five years. ✓
- **B.** She has been working here since five years. ✗

### CEFR Level Distribution

Questions cover all six CEFR levels, randomized throughout the assessment:
- **A1–A2**: Basic grammar (verb forms, subject-verb agreement, simple tenses)
- **B1–B2**: Intermediate (conditionals, passives, reported speech, gerunds/infinitives)
- **C1–C2**: Advanced (inversion, subjunctive, complex constructions, literary forms)

### Grammar Categories Tested

1. Verb Tenses
2. Subject-Verb Agreement
3. Articles
4. Prepositions
5. Pronouns
6. Modal Verbs
7. Conditionals
8. Passive Voice
9. Active Voice
10. Reported Speech
11. Relative Clauses
12. Gerunds and Infinitives
13. Conjunctions
14. Sentence Structure
15. Word Order
16. Quantifiers
17. Comparatives and Superlatives
18. Advanced Grammatical Constructions
19. Inversion
20. Subjunctive Structures

### Scoring Methodology

- **Per-Level Accuracy**: Calculated for each CEFR level separately
- **Weighted CEFR Estimate**: Higher levels weighted more heavily
- **Conservative Estimation**: Requires demonstrated proficiency at each level
- **IELTS Band Prediction**: Indicative range based on CEFR mapping (not official)

## Data Persistence

- SQLite database stored in IndexedDB
- Survives browser restarts
- Stores: test attempts, answers, settings (last used version)
- **Clearing browser data will delete all history**

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

MIT License - Free for personal and educational use.

## Attribution

English Level Test Organized by FayyazKhan