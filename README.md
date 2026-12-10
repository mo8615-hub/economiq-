# ECONOMIQ

An AI-powered revision platform for **Pearson Edexcel A level Economics A (9EC0)**: specification checklist, revision library, flashcards, interactive diagrams, AI-generated practice papers with mark schemes, AI marking of typed and handwritten answers, a mistake bank, progress analytics and an AI tutor.

> ECONOMIQ is independent and is not affiliated with or endorsed by Pearson. Every paper it generates is labelled
> **"ORIGINAL AI-GENERATED PRACTICE PAPER – NOT AN OFFICIAL PEARSON EXAMINATION."** No past papers, mark schemes or
> textbooks are reproduced. AI marking is guidance, not an official grade.

## Stack

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4 · Motion · React Three Fiber · PostgreSQL + Drizzle ORM · Anthropic Claude API (server-side only) · Vitest · Playwright.

## What you need (credentials)

| Variable | Required | What it's for |
|---|---|---|
| `DATABASE_URL` | **Yes** | PostgreSQL 14+ connection string (local Postgres, Neon, Supabase, Railway, RDS…). |
| `GROQ_API_KEY` | For AI features (free) | Free AI from Groq (console.groq.com). Used when no Claude key is set, or when `AI_PROVIDER=groq`. On the free plan (8,000 tokens a minute and about 200,000 a day per model, shared by the whole site) students generate practice question sets (up to 6 questions / 40 marks) instead of full papers, with lower per-student daily limits sized for about 10 students (4 sets, 4 markings, 30 tutor messages, 10 photo uploads; override with the `LIMIT_FREE_*` variables); PDF upload and tutor web search aren't available (photos work). Exams are written one part at a time and checked by a second model with its own allowance. When a model's daily allowance runs out, the next model takes over automatically (120B → 20B → Qwen; handwriting has no backup), and anything a backup model wrote or marked is labelled so students double-check it. Turn on Zero Data Retention in Groq's Data Controls. Models: `GROQ_MODEL` (default `openai/gpt-oss-120b`), `GROQ_MODEL_OCR` (default `qwen/qwen3.8-27b`, must read images), or `GROQ_MODEL_<FEATURE>`. |
| `ANTHROPIC_API_KEY` | For AI features (paid) | Paper generation, marking, handwriting OCR and the tutor. Get one at console.anthropic.com. **Never** prefix it with `NEXT_PUBLIC_`; it is only read on the server. |
| `ECONOMIQ_MODEL` | Optional | Which Claude model the AI uses: `haiku` (default, cheapest), `sonnet` or `opus`. Set `ECONOMIQ_MODEL_EXAMS`, `_MARKING`, `_OCR` or `_TUTOR` to choose per feature. |
| `RESEND_API_KEY`, `EMAIL_FROM` | For password reset | Sends "reset your password" emails via [Resend](https://resend.com) (free tier available). `EMAIL_FROM` must use a domain you have verified in Resend. |
| `APP_URL` | For password reset in production | The site's public address, e.g. `https://economiq.example.com`. Emailed links are only ever built from this, never from the incoming request. |

Without the email settings, "Forgot your password?" explains that reset by email isn't set up yet. Without an AI key (`GROQ_API_KEY` or `ANTHROPIC_API_KEY`) the app still works for revision notes, flashcards, diagrams, the checklist and accounts. AI features show a clear "not configured" message instead of pretending to work.

Optional settings (free-launch limits and flags) are listed in `.env.example` and `src/config/features.ts`, e.g. `LIMIT_FREE_PAPERS_PER_DAY`, `LIMIT_FREE_MARKINGS_PER_DAY`, `LIMIT_FREE_TUTOR_PER_DAY`, `LIMIT_FREE_OCR_PER_DAY`, `FEATURE_TUTOR_WEB_SEARCH`. There are no payment gates.

## Run it locally

```bash
npm install
cp .env.example .env            # then fill in DATABASE_URL (and GROQ_API_KEY or ANTHROPIC_API_KEY for AI)
npx drizzle-kit migrate          # creates the tables
npm run dev                      # http://localhost:3000
```

### Deploy on Vercel + Neon

1. Import the GitHub repo in Vercel (framework: Next.js, no settings to change) and deploy.
2. In the Vercel project: **Storage → Create Database → Neon**, region **London (eu-west-2)**, connect it to all environments. This adds `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct).
3. Add `GROQ_API_KEY` (free) or `ANTHROPIC_API_KEY`, and `APP_URL` = your production address, under **Settings → Environment Variables**.
4. Redeploy. Production builds run `scripts/vercel-build.sh`, which applies database migrations (over the direct connection) and then builds; preview builds never touch the database. A failed migration fails the deploy, so a broken version never goes live.

`vercel.json` runs functions in London (`lhr1`, next to the database) and gives the AI routes up to 5 minutes.

Other hosts: Production: `npm run build && npm start`. Deploys to any Node host (Vercel, Railway, Fly, Render). Set the two variables in the host's environment settings, run `npx drizzle-kit migrate` against the production database once, and serve over HTTPS (session cookies are `Secure` in production).

## Tests

```bash
npm test                         # unit tests (exam blueprint, validators, marking rules, analytics)
npm run test:e2e                 # Playwright on iPhone 15 Pro + desktop Chrome
```

End-to-end tests start (or reuse) a dev server in **fixture mode** (`AI_FIXTURES=1 E2E_TEST=1`): every AI response is a fixed sample clearly marked **TEST MODE**, so no API key is used or billed. Fixture mode requires both variables and must never be set in production. The suite needs `DATABASE_URL`, creates throwaway `e2e-…@example.com` students and deletes them when it finishes.

Coverage includes sign-up/sign-in, every page rendering without errors or sideways scrolling, the full generate → sit → autosave → submit → mark → feedback → mistake-bank flow, the tutor, cross-account isolation (another student gets 404 for your papers, attempts and chats), mark schemes hidden until marking, CSRF (Origin) checks, 401s for signed-out API calls, httpOnly/SameSite session cookies, and that no secret keys appear in browser JavaScript.

## Password reset

Students request a link at `/forgot-password`. The link is single-use, expires after 30 minutes, and only its SHA-256 hash is stored. The token is carried in the URL fragment (`#token=…`) so it never reaches server logs or other sites. The response is identical whether or not the email has an account, requests are rate-limited per IP and per address, and demo accounts never receive links. Setting a new password signs out every device and signs in the current one. In end-to-end tests (`E2E_TEST=1`, non-production, no provider configured) emails are written to a local outbox file instead of being sent.

## How the AI parts work

- **Paper generation** (`src/lib/ai/generate.ts`): the paper structure comes from a fixed blueprint (`src/lib/exams/structure.ts`). Claude writes each section as structured output. Code then validates it: question numbers, marks, AO splits, extract tables, MCQ options, allowed topics, and that all data is labelled synthetic. A second Claude pass reviews quality, and a section is regenerated if critical issues are found.
- **Marking** (`src/lib/ai/mark.ts`): MCQs are marked by code. Written answers are marked against the stored mark scheme and level descriptors. The output is normalised so marks can't exceed the maximum, AO marks reconcile with the total, blank answers score 0 and low-confidence marks are flagged for review. Length is never rewarded.
- **Handwriting/PDF**: transcribed by Claude, then shown to the student to correct *before* marking. Uploaded files are processed in memory and never stored.
- **Tutor**: keeps theory, real evidence and illustrative examples separate. Optional web search is restricted to official sources (ONS, Bank of England, OBR, gov.uk, IFS, IMF, World Bank, OECD, WTO, EU) and cited. It never invents sources or statistics.

## Things to check before launch

1. **Section tariffs.** Question types and mark tariffs in `src/lib/exams/structure.ts` are modelled on the published 9EC0 assessment structure. Check them against a recent past paper you have permission to use, and adjust if Pearson has changed the format.
2. **Content review.** Revision notes and flashcards were written for this project. An economics teacher should review them, in particular for recent policy facts (e.g. the DMCC Act 2024, the bankers' bonus cap) and topics that overlap (3.4.6 / 3.6.1).
3. **Real AI runs.** The automated tests use fixtures. Once an AI key is set, generate and mark a few papers of each type and read the results.
4. **Privacy notice** (`/privacy`): confirm the wording with whoever is the data controller. The app collects only an email, a display name and optional exam year; students can export or delete everything from Profile.

## Demo accounts

Accounts with `is_demo = true` show a "Demonstration account" banner on every analytics view, and their data is labelled as sample data. Real accounts only ever show the student's own activity; nothing is padded or estimated.

## Project layout

```
src/app/(app)/        signed-in pages (home, revision, exams, progress, tutor, profile)
src/app/api/          route handlers (auth, exams, attempts, mistakes, progress, tutor, account)
src/content/          9EC0 topics, notes, flashcards, diagram definitions
src/lib/ai/           Claude client, generation, marking, OCR, tutor, test fixtures
src/lib/exams/        blueprint, validation, marking rules, queries
src/lib/db/           Drizzle schema
drizzle/              SQL migrations
tests/unit, tests/e2e
```
