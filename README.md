# Skillify — Student Skill Gap Analyser & Learning Path Recommender

**Live Demo:** https://skillify-ebon.vercel.app/  
**GitHub Repository:** https://github.com/rajkarunadasan/skillify  
**Team:** Raj Karunadasan, Sivasakthi Balan, Yadhu  
**Winter School Project 19** (`AI-Assisted Software Development — Zero to Prototype`)  
Owner: Placement / Training Cell · Users: Students, Placement Trainers, Faculty Mentors  
**Synthetic data only.** Does **not** compute an automated employability score or hiring decision.

## Key Features
- **Student Profile & Courses/Projects (`/profile`)**: Add coursework and projects (auto-saved immediately on add/remove) plus optional resume upload (`.pdf`, `.txt`, `.md`, max 5 MB) or pasted text. Server validates extension, MIME type, binary/magic bytes (`%PDF-`), and size limit.
- **PII Redaction & Human-Approved Extraction (`/approvals`)**: Strips names, emails, phone numbers, register numbers, personal profile URLs, and addresses before calling Gemini (`gemini-3.5-flash-lite` via Vercel AI SDK). Resume and JD text are isolated inside `<untrusted_document_data>` delimiters, validated against a strict Zod schema, and checked for verbatim quoted snippets. **Every extracted skill is a pending suggestion** until a human approves, edits, or rejects it. Duplicate reviews are blocked server-side (`409 Conflict`).
- **No-AI Fallback**: Without `GOOGLE_GENERATIVE_AI_API_KEY` (or if Gemini fails), manual skill entry, deterministic gap scoring, and curated learning path ranking continue to work. An explicitly labelled non-AI dictionary helper (`Non-AI keyword helper`) is also available so AI output is never misrepresented.
- **20 Synthetic Job Descriptions (`/roles`)**: Searchable/filterable catalogue mapped to 42 skills (157 requirements) with an acyclic prerequisite DAG and explicit weights (`1–5`). Faculty can add new JDs and queue extracted requirements for review.
- **Skill Map (`/skills`)**: Separates **Demonstrated** skills (project, course, or completed-resource evidence, counts `×1.0`) from **Self-reported** skills (counts `×0.5`) and **Missing** skills (`0`), with inline editing/correction (including evidence links).
- **Deterministic Gap Analysis (`/gap-analysis`)**: Plain code formula:
  ```text
  gap_score = role_weight × max(0, required_level − effective_credit)
  ```
  Displays the exact calculation and level-vs-target meter for every skill. Zero LLM ranking, zero employability score.
- **Prerequisite-First Learning Path (`/learning-path`)**: Topological sort (Kahn's algorithm) ensures unmet prerequisites come first, recommending **only** from the curated catalogue (51 verified official `https://` docs/courses/project links) with a plain-English reason for every step.
- **Progress Tracker & Reassessment History (`/progress`)**: Mark curated resources in progress / completed, optionally attach notes/links to log deduplicated demonstrated evidence, and save reassessment snapshots with trend charts.
- **Server-Enforced Faculty Dashboard (`/faculty`)**: Cohort overview across 30 synthetic students, common skill-gap bar chart for workshop planning, inline evidence verification/correction, curated catalogue management (with taxonomy validation), and immutable audit log. Students receive HTTP `403` on `/api/faculty/*` and are redirected from `/faculty`.
- **Quick Navigation (`Ctrl K` / `Cmd K`)**: Keyboard command palette in the top bar for jumping directly to any screen.

## Tech Stack
- **Frontend & Styling**: Next.js 15.5.31 (App Router, TypeScript), Tailwind CSS v4, Lucide Icons, Recharts, bundled offline `@fontsource/bricolage-grotesque` & `@fontsource/plus-jakarta-sans` fonts
- **Database, Auth & Storage**: Supabase (Postgres, Auth, private Storage bucket, Row-Level Security, API grants) — with an automatic **Local Demo Mode** (`.data/demo-store.json`, or `/tmp/skillify-demo-data` on Vercel) when Supabase env vars are unset
- **AI Extraction**: Gemini API (`gemini-3.5-flash-lite`) via Vercel AI SDK (`ai`, `@ai-sdk/google`), strict Zod validation
- **PDF Parsing**: `unpdf` (serverless-safe, zero canvas native deps)
- **Testing & Quality**: Vitest (17 unit tests), Playwright E2E spec, 30-check local HTTP/SSR smoke test, static privacy/security checker (6 checks across 57 files), manual-label evaluation harness
- **Deployment**: Live on Vercel (auto-deploys from `main`) + Supabase Cloud

## Quick Start (Local Demo Mode — no cloud keys needed)
```bash
npm install
npm run seed:sql        # Regenerates supabase/seed.sql (already included)
npm run dev             # Starts http://localhost:3000
```
Synthetic demo credentials (quick-fill buttons on `/login`):
- **Student:** `student.demo@example.edu` / `DemoStudent!2026` (`Alex Rivera`)
- **Faculty:** `faculty.demo@example.edu` / `DemoFaculty!2026` (`Dr. Alice Mercer`)

## Full Setup (Supabase + Gemini + Vercel)
1. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (local CLI only — used strictly by `scripts/seed-supabase-users.ts`; do **not** add to Vercel)
   - `GOOGLE_GENERATIVE_AI_API_KEY` (server-only — never prefix with `NEXT_PUBLIC_`)
   - `GEMINI_MODEL` (optional, default `gemini-3.5-flash-lite`)
   - `SESSION_SECRET` (random secret for signing local demo session cookies)
2. In your Supabase SQL Editor, run in order:
   1. `supabase/migrations/0001_initial_schema.sql`
   2. `supabase/migrations/0002_rls_and_storage.sql`
   3. `supabase/migrations/0003_grants.sql`
   4. `supabase/seed.sql`
3. Seed the 2 synthetic faculty + 30 synthetic student accounts into Supabase Auth & Postgres:
   ```bash
   npx tsx --env-file=.env.local scripts/seed-supabase-users.ts
   ```
4. Deploy to Vercel:
   - Import the GitHub repository in Vercel.
   - Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY`, and `SESSION_SECRET` in **Project Settings → Environment Variables**.
   - Deploy (`npm run build` compiles all 30 routes cleanly with zero native canvas dependencies).

## Useful Commands
| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Production build check (30 routes) |
| `npm run typecheck` | TypeScript strict type check (`tsc --noEmit`) |
| `npm run lint` | ESLint check |
| `npm test` | Run Vitest unit tests (17 tests: scoring, ordering, permissions, safety) |
| `npm run test:e2e` | Run Playwright main-flow E2E spec |
| `npm run privacy:check` | Run static privacy/security guard check (6 checks) |
| `npm run eval` | Evaluate Gemini extraction against `eval/manual_labels.json` |
| `npm run eval:baseline` | Evaluate non-AI keyword matcher baseline against `eval/manual_labels.json` |
| `npm run seed:sql` | Regenerate `supabase/seed.sql` from `src/lib/seed/*` |

## Team-of-Three Work Split (per Winter School Handbook)
- **Member A (UI / Application):** Profile, skill map, gap analysis breakdown, learning path, approvals UI, accessibility, user pilot.
- **Member B (Backend / Security / Deployment):** Supabase schema, RLS, API grants, private Storage, Auth/session enforcement, progress workflow, Vercel deployment.
- **Member C (AI / Logic / Validation):** PII redactor, Gemini extraction & prompt-injection boundary, deterministic scoring/DAG ordering, unit/E2E tests, hand-labelled evaluation.

## Documentation Deliverables
- [Architecture & Workflow](docs/architecture.md)
- [Database Design & RLS](docs/database-design.md)
- [2-Page User Guide](docs/user-guide.md)
- [Test Report](docs/test-report.md)
- [5-Minute Demo Script](docs/demo-script.md)
- [Prior-Art Comparison & Novelty Statement](docs/prior-art-template.md)
- [Extraction Evaluation Guide](eval/README.md)

## Current Status & Remaining Item
- **Completed & live:** Deployed on Vercel (`https://skillify-ebon.vercel.app/`), connected to Supabase Cloud (migrations `0001`–`0003`, seed catalogue, 32 synthetic Auth/DB accounts), live Gemini `gemini-3.5-flash-lite` extraction (**100.00% F1** on the team's 10 labelled samples — see explicit caveat in [docs/test-report.md](docs/test-report.md)), and prior-art comparison with 3 verified primary sources.
- **Pending (team action):** 5-user pilot feedback table in [docs/test-report.md](docs/test-report.md) Section 5, plus running Playwright Chromium E2E on a machine with browser binaries installed.
