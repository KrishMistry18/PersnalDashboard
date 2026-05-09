# 🚀 Personal Life Dashboard

A full-stack personal productivity dashboard built with Next.js 15, Supabase, and TailwindCSS v4.

**Live Demo:** _[Add your Vercel URL here after deployment]_

---

## ✨ Features

### 📊 Tracking Cards
| Card | What it tracks |
|------|---------------|
| 😴 Sleep | Hours slept, weekly chart, goal tracking |
| ✅ Habits | 6 daily habits with streaks & confetti on completion |
| 💻 Coding | Timer + manual entry, weekly chart |
| 🏋️ Gym | Workout toggle, streak, workout type tags |
| 📚 Study | Hours studied, weekly total |
| 😊 Mood | Emoji mood picker, weekly history |
| 💧 Water | Glass counter, 8-glass goal |
| 🖥️ Screen Time | Daily screen time with color-coded chart |
| 🙏 Gratitude | Daily journal with rotating prompts |
| 💰 Money | Earned vs spent tracker |
| 📝 Notes | Auto-saving daily notes with AI tags |
| 📖 Reading | Book progress tracker |
| 💡 Hobbies & Learnings | Track hobbies and new things learned |
| 🏆 Weekly Challenges | 3 rotating weekly XP challenges |

### 🎮 Gamification
- XP system with levels (500 XP per level)
- 15 achievement badges
- Daily combo bonus (sleep + gym + habits + mood)
- Weekly challenges with XP rewards
- Achievement wall modal

### 🧭 Navigation & UX
- Keyboard shortcuts (S/T/C/G/H/M to focus cards, ⌘K command palette)
- Drag-to-reorder cards (dnd-kit)
- Collapsible & pinnable cards
- Command palette with fuzzy search
- Framer Motion animations
- Confetti on completing all habits

### 🎨 Customization
- 6 accent color presets
- Custom avatar upload (compressed to 128×128)
- Settings popover in header

### 📈 Analytics
- 14-day productivity score chart
- Sleep vs mood correlation scatter
- Personal records (best sleep, study, streak, score)
- 90-day habit heatmap
- Forecast lines on coding & study charts
- PDF export of weekly summary

### 🔐 Authentication
- Email/password sign up & sign in via Supabase Auth
- Protected routes via Next.js middleware
- Per-user data isolation with Row Level Security

---

## 🛠️ Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Database & Auth:** Supabase (PostgreSQL + Auth)
- **Styling:** TailwindCSS v4
- **Charts:** Recharts
- **Animations:** Framer Motion
- **Drag & Drop:** @dnd-kit
- **Icons:** Lucide React
- **PDF Export:** jsPDF
- **Confetti:** canvas-confetti

---

## 🚀 Getting Started

### 1. Clone the repo
```bash
git clone https://github.com/KrishMistry18/PersnalDashboard.git
cd PersnalDashboard
npm install
```

### 2. Set up Supabase
1. Go to [supabase.com](https://supabase.com) and open your project
2. Go to **SQL Editor** and run the contents of `supabase/schema.sql`
3. Go to **Settings → API** and copy your **Project URL** and **anon public** key

### 3. Configure environment variables
```bash
cp .env.local.example .env.local
```
Fill in `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_key  # optional
```

### 4. Run locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

---

## ☁️ Deploy to Vercel

1. Push to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project** → Import your repo
3. Add environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_GEMINI_API_KEY` (optional)
4. Deploy!

> **Important:** In Supabase → Authentication → URL Configuration, add your Vercel URL to **Allowed Redirect URLs**.

---

## 📁 Project Structure

```
├── app/
│   ├── login/          # Auth page (sign in / sign up)
│   ├── page.tsx        # Main dashboard
│   ├── layout.tsx      # Root layout with providers
│   └── globals.css     # Global styles
├── components/
│   ├── dashboard/      # All card components + modals
│   └── ui/             # Reusable UI (SaveButton, GoalSuggestionBox)
├── contexts/           # React contexts (Auth, Gamification, Toast)
├── hooks/              # Custom hooks (useLocalStorage, useAccentColor, etc.)
├── utils/
│   ├── supabase/       # Supabase client
│   ├── types.ts        # TypeScript types
│   ├── dateUtils.ts    # Date helpers
│   └── gamification.ts # Gamification logic
├── supabase/
│   └── schema.sql      # Database schema — run in Supabase SQL Editor
├── public/
│   ├── manifest.json   # PWA manifest
│   └── icons/          # PWA icons
└── middleware.ts       # Auth route protection
```

---

## 📄 License

MIT © [Krish Mistry](https://github.com/KrishMistry18)
