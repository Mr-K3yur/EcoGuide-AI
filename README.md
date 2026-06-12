# 🌿 EcoGuide AI — Personal Sustainability Assistant

> An AI-powered web application that helps individuals understand, track, and reduce their carbon footprint through personalized insights, intelligent coaching, and gamification.

**Hackathon Challenge**: *"Design a solution that helps individuals understand, track, and reduce their carbon footprint through simple actions and personalized insights."*

**Chosen Vertical**: Personal Sustainability Assistant

---

## 🎯 Problem Statement

Climate change is the defining challenge of our generation. Yet most individuals don't know their personal carbon footprint, don't understand which actions have the greatest impact, and lack personalized guidance to make meaningful changes.

**EcoGuide AI** bridges this gap by acting as a personal environmental coach — calculating your carbon footprint from real emission data, providing AI-powered personalized recommendations ranked by impact, and tracking your progress with gamification to build lasting eco-friendly habits.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────┐
│              React SPA (Vite + TS)              │
├─────────────────────────────────────────────────┤
│                                                 │
│  ┌──────────┐  ┌───────────┐  ┌─────────────┐  │
│  │Onboarding│  │ Dashboard │  │ AI Coach    │  │
│  │  Wizard  │  │ + Charts  │  │ (Chat UI)   │  │
│  └────┬─────┘  └─────┬─────┘  └──────┬──────┘  │
│       │              │               │          │
│  ┌────▼──────────────▼───────────────▼──────┐   │
│  │           Service Layer                   │   │
│  ├───────────────────────────────────────────┤   │
│  │ Calculator │ Recommender │ Priority      │   │
│  │ Engine     │ Engine      │ Engine        │   │
│  ├────────────┼─────────────┼───────────────┤   │
│  │ Coach      │ Insights    │ Gamification  │   │
│  │ Engine     │ Engine      │ Service       │   │
│  └────────────┴──────┬──────┴───────────────┘   │
│                      │                          │
│  ┌───────────────────▼──────────────────────┐   │
│  │         Emission Factor Database          │   │
│  │    (EPA, DEFRA, Our World in Data)        │   │
│  └──────────────────────────────────────────┘   │
│                      │                          │
│  ┌───────────────────▼──────────────────────┐   │
│  │            localStorage                   │   │
│  │  Profile │ Activities │ Goals │ Gamification │
│  └──────────────────────────────────────────┘   │
│                                                 │
└─────────────────────────────────────────────────┘
```

### Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19 + TypeScript |
| **Styling** | TailwindCSS v4 (CSS-first) |
| **Charts** | Recharts v3.x |
| **Routing** | React Router v7 |
| **State** | React Context + useReducer |
| **Storage** | localStorage (fully offline) |
| **Icons** | Lucide React |
| **Testing** | Vitest + React Testing Library |
| **Build** | Vite |

---

## ✨ Features

### 1. Personalized Onboarding
Multi-step wizard collecting age, location, household size, transportation, diet, energy usage, shopping habits, and waste management preferences. Data stored locally.

### 2. Carbon Footprint Calculator
Calculates emissions from 5 categories using research-backed emission factors:
- **Transportation**: Car (0.21 kg/km), Bus (0.089), Train (0.041), Flight (0.255), Bike/Walk (0)
- **Home Energy**: Electricity (0.36 kg/kWh), Gas (2.0 kg/m³), Water (0.0003 kg/L)
- **Food & Diet**: Vegan (2.5 kg/day), Vegetarian (3.8), Mixed (5.6), High-meat (7.2)
- **Shopping**: Online orders (4.5 kg), Fashion (15 kg), Electronics (50 kg)
- **Waste**: Base emissions with recycling (up to -55%) and composting (-25%) reductions

Generates daily, weekly, monthly, and yearly footprint estimates.

### 3. AI Carbon Coach
Intelligent rule-based coaching engine that:
- Analyzes user behavior patterns
- Generates personalized recommendations
- Provides context-aware responses via a chat interface
- Each recommendation includes: Action, Reason, Estimated Reduction, Difficulty, Timeline

### 4. Smart Priority Engine
For every recommendation, calculates:
- **Impact Score** (1-10): Environmental benefit
- **Ease Score** (1-10): How easy to implement
- **Cost Score** (1-10): Financial cost involved
- **Priority = Impact + Ease - Cost**

Ranks and displays top 3 highest-impact actions.

### 5. Carbon Reduction Roadmap
Personalized plans:
- **7-Day Plan**: Quick wins
- **30-Day Plan**: Monthly transformation
- **90-Day Plan**: Quarterly sustainability journey

Checkable action items with progress tracking.

### 6. Progress Dashboard
- Carbon Score Ring (0-100)
- Green Persona Classification
- Emission breakdown pie chart
- 14-day trend line chart
- Top priority actions
- AI insights
- Daily eco tips

### 7. AI-Generated Insights
- Category breakdown analysis ("Transportation contributes 52%...")
- Trend comparisons ("You're 15% better than last week")
- National average comparisons
- Impact forecasts ("If behavior continues, your 10-year footprint...")
- Achievement-based insights

### 8. Challenges & Gamification
- 12 pre-built eco challenges (No-Car Day, Meat-Free Week, etc.)
- Points system (+10 per logged activity, challenge rewards up to 1000 pts)
- 10 unlockable achievements
- Daily logging streaks
- Level progression (every 500 points)

### 9. Extra Hackathon Features
- **Carbon Score (0-100)**: Higher = greener lifestyle
- **Green Persona**: Eco Beginner → Eco Explorer → Green Achiever → Climate Champion
- **Monthly Sustainability Report**: Comprehensive monthly overview
- **Impact Forecast**: Predictive analysis of future emissions
- **Explainability**: Every recommendation shows WHY it was generated (AI transparency)

---

## 🧮 How Carbon Calculation Works

```
Emission = Activity Data × Emission Factor

Daily Footprint = Transport + Energy + Food + Shopping + Waste

Score = f(Yearly Tonnes) → 0-100 scale
  < 2t → 95  |  < 4t → 80  |  < 6t → 65  |  < 8t → 50
  < 12t → 35 |  < 16t → 20  |  ≥ 16t → 10

Persona = f(Score)
  ≥ 80 → Climate Champion 🏆
  ≥ 60 → Green Achiever 🌿
  ≥ 40 → Eco Explorer 🌱
  < 40 → Eco Beginner 🌍
```

**Data Sources**: EPA (US), DEFRA (UK), Our World in Data, University of Michigan CSS

---

## 🧠 Recommendation Logic

```
IF user drives daily AND commute > 10km
  THEN suggest train (80% reduction per trip)
  Impact: 9, Ease: 4, Cost: 4 → Priority: 9

IF user has high-meat diet
  THEN suggest reducing to 3-4 meals/week
  Impact: 8, Ease: 5, Cost: 2 → Priority: 11

IF user doesn't compost
  THEN suggest starting composting
  Impact: 5, Ease: 5, Cost: 3 → Priority: 7
```

15+ rules covering all categories, each with full explainability.

---

## 🤖 AI Decision Engine

The Coach Engine orchestrates:
1. **Calculator** → computes current footprint
2. **Recommender** → generates applicable recommendations via IF-THEN rules
3. **Priority Engine** → ranks by `Impact + Ease - Cost`
4. **Intent Detection** → parses user queries for category keywords
5. **Response Generator** → formats personalized coaching output

All decisions are explainable — users can expand any recommendation to see WHY it was generated.

---

## 🔒 Security Measures

- ✅ HTML entity encoding (XSS prevention) via `sanitizeString()`
- ✅ Input validation for all form fields (range checks, type checks)
- ✅ Enum validation for categorical inputs
- ✅ No user-generated code execution
- ✅ Safe JSON parsing with fallbacks
- ✅ localStorage error handling
- ✅ No external API calls (fully offline, no data leaves the device)

---

## ♿ Accessibility Features

- ✅ Full keyboard navigation
- ✅ ARIA labels on all interactive elements
- ✅ ARIA roles (tablist, tab, progressbar, alert)
- ✅ Focus-visible styles
- ✅ `prefers-reduced-motion` support
- ✅ Semantic HTML (headings hierarchy, landmarks)
- ✅ Color contrast compliance (WCAG AA)
- ✅ Screen reader support (aria-label, role, aria-expanded)
- ✅ Responsive design (mobile, tablet, desktop)

---

## 🧪 Testing Strategy

**Framework**: Vitest + React Testing Library

| Test Suite | Tests | Coverage |
|-----------|-------|----------|
| Calculator Engine | 23 | All emission calculations, scoring, persona |
| Recommendation Engine | 11 | Rule matching, sorting, explainability |
| Priority Engine | 11 | Score formula, ranking, top-N, explanations |
| Validators | 19 | Numbers, strings, enums, profiles, activities |
| **Total** | **64** | Core business logic 100% covered |

```bash
npm test        # Run all tests
npm run test:watch  # Watch mode
```

---

## 📁 Project Structure

```
src/
├── components/
│   ├── ui/index.tsx        # Button, Card, Input, Badge, ProgressRing, etc.
│   └── layout/Layout.tsx   # Sidebar, Header, responsive shell
├── pages/
│   ├── Onboarding.tsx      # Multi-step profile wizard
│   ├── Dashboard.tsx       # Main overview with charts
│   ├── Calculator.tsx      # Activity logging with live preview
│   ├── Coach.tsx           # Chat-like AI coaching
│   ├── Roadmap.tsx         # 7/30/90-day sustainability plans
│   ├── Challenges.tsx      # Gamification challenges & achievements
│   ├── Insights.tsx        # AI insights & monthly report
│   └── Settings.tsx        # Profile edit, export, reset
├── services/
│   ├── calculatorEngine.ts     # Core emission calculations
│   ├── recommendationEngine.ts # Rule-based recommendations
│   ├── priorityEngine.ts       # Impact+Ease-Cost ranking
│   ├── coachEngine.ts          # AI coach orchestrator
│   ├── roadmapGenerator.ts     # Personalized plan generation
│   ├── insightsEngine.ts       # AI insights generation
│   ├── gamificationService.ts  # Points, streaks, achievements
│   └── storageService.ts       # localStorage wrapper
├── data/
│   ├── emissionFactors.ts  # Research-backed CO₂e factors
│   ├── challenges.ts       # Challenge & achievement definitions
│   └── countries.ts        # Country list & eco tips
├── utils/
│   ├── constants.ts        # App constants & labels
│   ├── formatters.ts       # Number/date formatting
│   └── validators.ts       # Input validation & XSS sanitization
├── types/index.ts          # TypeScript interfaces
├── context/AppContext.tsx   # Global state management
├── tests/                  # Unit test suites
├── App.tsx                 # Router & app structure
├── main.tsx                # Entry point
└── index.css               # Design system & animations
```

---

## 📋 Assumptions

1. Emission factors represent global averages; real-world values vary by region
2. Food emissions are daily averages per diet type (simplified from per-meal data)
3. Shopping emissions include full lifecycle (production + shipping)
4. All data stays on-device (localStorage); no cloud sync
5. The AI coach is rule-based (not LLM-powered) for privacy and reliability
6. One tree absorbs approximately 22 kg CO₂ per year (used in comparisons)

---

## 🚀 Future Improvements

- 🔌 Integration with smart home APIs for real energy tracking
- 📱 Progressive Web App (PWA) for mobile install
- 🌐 Cloud sync with user accounts
- 🤖 LLM integration for natural language coaching
- 📊 Community benchmarking and leaderboards
- 🗺️ Regional emission factors based on local grid data
- 📸 Receipt scanning for shopping emissions
- 🏢 Team/organization challenges
- 📈 Advanced ML-based prediction models
- 🔗 Carbon offset marketplace integration

---

## 💻 Installation

```bash
# Clone the repository
git clone <repository-url>
cd ecoguide-ai

# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 🖼️ Screenshots

_Screenshots are generated from the running application:_

| Dashboard | AI Coach | Calculator |
|-----------|----------|------------|
| Carbon score ring, emission breakdown, trends | Chat interface with recommendations | Activity logging with live preview |

| Roadmap | Challenges | Insights |
|---------|------------|----------|
| 7/30/90-day personalized plans | Eco challenges with gamification | Monthly reports & forecasts |

---

## 📄 License

MIT

---

<p align="center">
  Built with 🌿 for a greener future<br>
  <strong>EcoGuide AI</strong> — Your Personal Sustainability Coach
</p>
