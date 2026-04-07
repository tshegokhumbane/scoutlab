# ⚽ ScoutLab

A professional sports analytics platform for scouts and analysts. Supports Football, Cricket, and Rugby Union.

## Features

- 📊 **Player performance analytics** — radar charts, head-to-head comparison, stat tables
- 👤 **Player profiles** — detailed view with AI-generated scouting bios
- ★ **Watchlist** — shortlist players across sessions
- 🤖 **AI Scout Reports** — powered by Claude (Anthropic)
- 📄 **PDF Export** — print-ready scouting reports
- 📁 **CSV upload** — bring your own player data

---

## Local Development

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/scoutlab.git
cd scoutlab
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up your API key

```bash
cp .env.example .env.local
```

Open `.env.local` and add your Anthropic API key:

```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

Get a free key at [console.anthropic.com](https://console.anthropic.com).

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deploy to Vercel (Free)

### Option A — Vercel CLI (fastest)

```bash
npm install -g vercel
vercel
```

Follow the prompts. When asked about environment variables, add `ANTHROPIC_API_KEY`.

### Option B — GitHub + Vercel Dashboard

1. Push this repo to GitHub:
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/scoutlab.git
git push -u origin main
```

2. Go to [vercel.com](https://vercel.com) → **New Project** → Import your GitHub repo

3. In **Environment Variables**, add:
   - `ANTHROPIC_API_KEY` = your key from [console.anthropic.com](https://console.anthropic.com)

4. Click **Deploy** — done in ~60 seconds ✅

---

## CSV Format

Upload your own player data. Column headers must match the sport:

**Football:**
```
name, position, age, club, goals, assists, shots, passes, tackles, dribbles, minutes
```

**Cricket:**
```
name, position, age, club, runs, wickets, average, strikeRate, catches, economy, matches
```

**Rugby Union:**
```
name, position, age, club, tries, tackles, carries, lineouts, scrums, penaltiesWon, minutes
```

---

## Tech Stack

| Layer | Tool |
|---|---|
| Frontend | React 18 + Vite |
| Charts | Recharts |
| AI | Anthropic Claude API |
| Deployment | Vercel (free tier) |
| API Proxy | Vercel Serverless Functions |

---

## Security Note

Your `ANTHROPIC_API_KEY` is stored as a Vercel environment variable and never exposed to the browser. All AI requests are proxied through `/api/claude`.

---

Built with ScoutLab Analytics Platform.
