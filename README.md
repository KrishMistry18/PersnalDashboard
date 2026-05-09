# 🧠 Life Dashboard

A personal productivity dashboard to track sleep, study, coding, gym, habits, mood, money, water, screen time, gratitude, reading, and hobbies — all in one place.

**Live Demo:** _[Add your Vercel URL here after deployment]_

---

## ✨ Features

| Category | Cards |
|---|---|
| **Daily Tracking** | Sleep, Study, Coding (with timer), Gym, Habits, Mood |
| **Wellness** | Water Intake, Screen Time, Gratitude Journal |
| **Growth** | Reading Progress, Hobbies & Learnings |
| **Finance** | Money (Earned vs Spent) |
| **Reflection** | Daily Notes (auto-save) |
| **Analytics** | 14-day charts, Personal Records, Habit Heatmap, Sleep/Mood Correlation |
| **Gamification** | XP system, Levels, 15 Badges, Weekly Challenges, Daily Combo bonus |
| **Navigation** | Keyboard shortcuts, Command palette (⌘K), Drag-to-reorder cards |
| **UX** | Collapsible/pinnable cards, Framer Motion animations, Confetti on habit completion |
| **PWA** | Installable as a mobile app |

---

## 🛠 Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Styling:** TailwindCSS v4
- **Database:** Supabase (PostgreSQL + Auth)
- **Charts:** Recharts
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Drag & Drop:** @dnd-kit
- **PDF Export:** jsPDF
- **AI:** Google Gemini 2.0 Flash (optional)

---

## 🚀 Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/KrishMistry18/PersnalDashboard.git
cd PersnalDashboard
npm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `supabase-schema.sql`
3. Go to **Project Settings → API** and copy your URL and anon key

### 3. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Optional — get free key at https://aistudio.google.com
NEXT_PUBLIC_GEMINI_API_KEY=your-gemini-key
```

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## ☁️ Deploy to Vercel

1. Push to GitHub
2. Import the repo at [vercel.com/new](https://vercel.com/new)
3. Add environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_GEMINI_API_KEY` (optional)
4. Deploy — Vercel auto-detects Next.js

---

## 🗄 Database Schema

Run `supabase-schema.sql` in your Supabase SQL Editor. It creates:

- **`profiles`** — user name, avatar, accent color preference
- **`day_data`** — daily tracking data (JSONB), one row per user per day
- Row Level Security (RLS) ensures users only access their own data

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|---|---|
| `S` | Focus Sleep card |
| `T` | Focus Study card |
| `C` | Focus Coding card |
| `G` | Focus Gym card |
| `H` | Focus Habits card |
| `M` | Focus Mood card |
| `A` | Open Analytics |
| `?` | Show shortcuts help |
| `⌘K` | Open command palette |
| `Esc` | Close any modal |

---

## 📁 Project Structure

```
app/
  page.tsx          — Main dashboard (auth-gated)
  layout.tsx        — Root layout with providers
  globals.css       — Global styles + theme
components/
  auth/             — Login / Signup page
  dashboard/        — All card components + Header
  ui/               — Shared UI (SaveButton, GoalSuggestionBox)
contexts/
  AuthContext.tsx   — Supabase auth state
  GamificationContext.tsx
  ToastContext.tsx
hooks/
  useSupabaseData.ts — Syncs day data to/from Supabase
  useAccentColor.ts
  useCardUIState.ts
  useGoalSuggestion.ts
  ...
utils/
  supabase.ts       — Supabase client
  gemini.ts         — Gemini API helper
  types.ts          — DayData type + helpers
  dateUtils.ts
supabase-schema.sql — Database schema (run once)
```

---

## 📄 License

MIT © [Krish Mistry](https://github.com/KrishMistry18)
