# ScopeGuard

**Finds unbilled extra work agencies give away for free, and auto-generates the invoice to recover it.**

ScopeGuard is an AI-powered revenue-leakage detection tool for agencies, freelancers, and consultants. It reads unstructured client messages (Slack, email, WhatsApp, call notes), compares every request against your signed Statement of Work, and auto-generates professional change-order emails to recover lost billable revenue — priced in **Indian Rupees (₹)**.

> Runs fully in **demo mode with zero configuration** — perfect for a live hackathon. Add API keys and SMTP when you want real AI and real emails.

## The Problem

Agencies lose 20–30% of billable revenue every month because small "extra" client requests slip through the cracks. Account managers rarely have time to manually compare every Slack message against the contract and raise change orders.

## The Solution

ScopeGuard automates the whole workflow:

1. **Extract** — AI parses client messages and identifies every discrete request
2. **Classify** — Each request is compared against your SOW (in-scope / out-of-scope / ambiguous) with reasoning
3. **Estimate** — Effort (hours) and revenue (₹) per item, plus total recoverable revenue
4. **Recover** — A polished change-order email + branded PDF report, ready to send over your own SMTP

## Features

- AI scope analysis with **OpenAI *and* Google Gemini**, provider selection, and **automatic fallback** (→ demo mode never breaks)
- Out-of-scope detection with severity, reasoning, effort and **₹ revenue** estimates
- Total recoverable-revenue calculation and **AI confidence** scoring
- One-click **change-order email** generation + **real email sending via Nodemailer** (any SMTP: Gmail, Outlook/Office365, Zoho, SendGrid, Brevo, Mailgun, Amazon SES…)
- Branded **PDF report** (executive summary, detected extra work, revenue recovery, recommended actions) — preview, download & print
- **Authentication** (register / login / logout / forgot password, optional Google OAuth via Supabase)
- **Analytics dashboard** — money at risk, estimated recovery, projects, AI confidence, revenue trend, recent activity, search & filters, interactive charts
- **Supabase** persistence (with per-user Row Level Security) and a local JSON fallback store
- Fully **India-localized**: ₹ everywhere, Indian number formatting (lakh/crore)
- Premium SaaS design: custom palette, Inter typography, Framer Motion animations, glassmorphism, dark mode, responsive & accessible

## Quick Start

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables (all optional — app runs in demo mode without them)
cp .env.example .env.local

# Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Click **Run Demo** or **New Analysis → Load sample data** to see the full flow with no keys.

## Environment Variables

All variables are **optional**. See [`.env.example`](./.env.example).

| Variable | Purpose |
|----------|---------|
| `OPENAI_API_KEY`, `OPENAI_MODEL` | Enable live OpenAI analysis |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Enable live Google Gemini analysis |
| `USE_MOCK_AI` | Force demo/mock mode even if keys exist |
| `DEFAULT_HOURLY_RATE` | Default rate (₹) for revenue estimates |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Cloud auth + persistence |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_SECURE`, `FROM_EMAIL`, `FROM_NAME` | Real email sending |

If **both** AI keys are set, you can choose the provider in the UI; if the chosen one fails, ScopeGuard automatically falls back to the other, then to demo results.

### Gmail SMTP example

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=you@gmail.com
SMTP_PASSWORD=your_16_char_app_password   # Google Account → Security → App passwords
FROM_EMAIL=you@gmail.com
FROM_NAME=Your Agency
```

## Supabase (optional)

1. Create a Supabase project.
2. Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL editor (creates the `analyses` table with RLS policies).
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to your env. Auth and history automatically switch from local mode to Supabase.

> **Note:** A `SUPABASE_SERVICE_ROLE_KEY` is **not required**. The app uses the anon key server-side with RLS policies that permit all operations (the server is the trusted proxy). Adding the service role key is optional and provides no additional functionality in the current architecture.

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS, Framer Motion, Lucide icons
- **AI:** OpenAI + Google Gemini with Zod-validated structured output and fallback
- **Email:** Nodemailer (any SMTP)
- **PDF:** jsPDF + jspdf-autotable
- **Charts:** Recharts
- **Auth & DB:** Supabase (with local JSON fallback)
- **State:** Zustand

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| `POST` | `/api/analyze` | Runs the full pipeline: extract → classify → estimate → email + summary |
| `GET`  | `/api/status` | Reports configured providers (AI, SMTP, Supabase) |
| `GET` / `DELETE` | `/api/history` | Lists / deletes saved analyses (per `userId`) |
| `POST` | `/api/email/send` | Sends the change-order email via SMTP |

## Scripts

```bash
npm run dev      # Start dev server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # ESLint
npm test         # Jest unit tests
```

## Project Structure

```
src/
├── app/
│   ├── api/{analyze,status,history,email/send}/route.ts
│   ├── (auth) login / register / forgot-password
│   ├── analyze/         # AI workflow
│   ├── dashboard/       # analytics
│   ├── layout.tsx, page.tsx (landing)
├── components/          # UI, charts, analysis, auth, app shell
├── lib/
│   ├── ai/              # prompts, schema, mock, providers, analyze
│   ├── db/              # supabase + local store + repository
│   ├── email/           # nodemailer
│   ├── pdf/             # jsPDF report
│   └── utils.ts         # INR formatting & helpers
└── types/
supabase/schema.sql
```

## License

MIT
