# Skillify — Student Skill Gap Analyser & Learning Path Recommender

**Live Demo:** https://skillify-ebon.vercel.app/  
**GitHub Repository:** https://github.com/rajkarunadasan/skillify  
**Team:** Raj Karunadasan, Sivasakthi Balan, Yadhu  
**Winter School Project 19** (`AI-Assisted Software Development — Zero to Prototype`)  
Owner: Placement / Training Cell · Users: Students, Placement Trainers, Faculty Mentors  
**Synthetic data only.** Does **not** compute an automated employability score or hiring decision.

## Key Features
- **Student Profile & Courses/Projects (`/profile`)**: Add coursework, projects, and optional resume (`.pdf`, `.txt`, `.md`, max 5 MB). Server validates extension, MIME type, binary/magic bytes (`%PDF-`), and size limit.
- **PII Redaction & Human-Approved Extraction (`/approvals`)**: Strips names, emails, phone numbers, register numbers, personal profile URLs, and addresses before calling Gemini (via Vercel AI SDK). Resume and JD text are isolated inside `<untrusted_document_data>` delimiters, validated against a strict Zod schema, and checked for quoted evidence snippets. **Every extracted skill is a pending suggestion** until the student (or faculty for JDs) approves, edits, or rejects it.
- **No-AI Fallback**: Without `GOOGLE_GENERATIVE_AI_API_KEY` (or if Gemini fails), manual skill entry, deterministic gap scoring, and curated learning path ranking continue to work. An explicitly labelled non-AI dictionary helper (`Non-AI keyword helper`) is also available so AI output is never misrepresented.
- **20 Synthetic Job Descriptions (`/roles`)**: Searchable/filterable catalogue mapped to 42 skills with prerequisite DAG and explicit weights (1–5).
- **Skill Map (`/skills`)**: Separates **Demonstrated** skills (linked evidence, counts `×1.0`) from **Self-reported** skills (counts `×0.5`) and **Missing** skills (`0`), with inline editing/correction.
- **Deterministic Gap Analysis (`/gap-analysis`)**: Plain code formula:
  ```text
  gap_score = role_weight × max(0, required_level − effective_credit)
  ```
  Displays the exact calculation for every skill. Zero LLM ranking, zero employability score.
- **Prerequisite-First Learning Path (`/learning-path`)**: Topological sort (Kahn's algorithm) ensures unmet prerequisites come first, recommending **only** from the curated catalogue (51 verified official docs/courses/project links) with a plain-English reason for every step.
- **Progress Tracker & Reassessment History (`/progress`)**: Mark curated resources in progress / completed, attach notes/links to upgrade evidence to demonstrated, and save reassessment snapshots with trend deltas.
- **Server-Enforced Faculty Dashboard (`/faculty`)**: Cohort overview across 30 synthetic students, common skill-gap chart for training planning, inline evidence verification/correction, curated catalogue management, and immutable audit log. Students receive HTTP `403` on `/api/faculty/*` and are redirected from `/faculty`.

## Tech Stack
- **Frontend & Server**: Next.js 15 (App Router, TypeScript), Tailwind CSS v4, Lucide Icons, Recharts
- **Database, Auth & Storage**: Supabase (Postgres, Auth, private Storage bucket, Row-Level Security) — with an automatic clearly-labelled **Local Demo Mode** (`.data/demo-store.json`) when Supabase env vars are unset
- **AI Extraction**: Gemini API via Vercel AI SDK (`ai`, `@ai-sdk/google`), strict Zod validation
- **PDF Parsing**: `unpdf` (serverless-safe, zero canvas native deps)
- **Testing**: Vitest (unit tests), Playwright (E2E test), static privacy/security checker, manual-label evaluation script
- **Deployment Target**: Vercel

## Quick Start (Local Demo Mode — no cloud keys needed)
```bash
npm install
npm run seed:sql        # Regenerates supabase/seed.sql (already included)
npm run dev             # Starts http://localhost:3000
```
Synthetic demo credentials (shown on `/login`):
- **Student:** `student.demo@example.edu` / `DemoStudent!2026`
- **Faculty:** `faculty.demo@example.edu` / `DemoFaculty!2026`

## Full Setup (Supabase + Gemini + Vercel)
1. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only — only needed for `scripts/seed-supabase-users.ts`)
   - `GOOGLE_GENERATIVE_AI_API_KEY` (server-only — never prefix with `NEXT_PUBLIC_`)
   - `GEMINI_MODEL` (optional, default `gemini-3.5-flash-lite`)
2. In your Supabase SQL Editor, run in order:
   1. `supabase/migrations/0001_initial_schema.sql`
   2. `supabase/migrations/0002_rls_and_storage.sql`
   3. `supabase/seed.sql`
3. Seed the 2 synthetic faculty + 30 synthetic student accounts into Supabase Auth:
   ```bash
   npx tsx --env-file=.env.local scripts/seed-supabase-users.ts
   ```
4. Deploy to Vercel:
   - Import the Git repository in Vercel.
   - Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `GOOGLE_GENERATIVE_AI_API_KEY` in Project Settings → Environment Variables.
   - Deploy (`npm run build` runs cleanly with zero native canvas dependencies).

## Useful Commands
| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Production build check |
| `npm run typecheck` | TypeScript strict type check (`tsc --noEmit`) |
| `npm run lint` | ESLint check |
| `npm test` | Run Vitest unit tests (scoring, ordering, permissions, privacy, upload validation, injection) |
| `npm run test:e2e` | Run Playwright main-flow E2E test |
| `npm run privacy:check` | Run static privacy/security guard check |
| `npm run eval` | Evaluate Gemini extraction against hand-written `eval/manual_labels.json` |
| `npm run eval:baseline` | Evaluate non-AI keyword matcher baseline against `eval/manual_labels.json` |
| `npm run seed:sql` | Regenerate `supabase/seed.sql` from `src/lib/seed/*` |

## Team-of-Three Work Split (per Winter School Handbook)
- **Member A (UI / Application):** Profile, skill map, gap analysis breakdown, learning path, approvals UI, accessibility, user pilot.
- **Member B (Backend / Security / Deployment):** Supabase schema, RLS, private Storage, Auth/session enforcement, progress workflow, Vercel deployment.
- **Member C (AI / Logic / Validation):** PII redactor, Gemini extraction & prompt-injection boundary, deterministic scoring/DAG ordering, unit/E2E tests, hand-labelled evaluation.

## Documentation Deliverables
- [Architecture & Workflow](docs/architecture.md)
- [Database Design & RLS](docs/database-design.md)
- [2-Page User Guide](docs/user-guide.md)
- [Test Report](docs/test-report.md)
- [5-Minute Demo Script](docs/demo-script.md)
- [Prior-Art Comparison Template](docs/prior-art-template.md)
- [Extraction Evaluation Guide](eval/README.md)

## What Could Not Be Verified in This Local Build Environment
- **Live Supabase Cloud execution**: Migrations and RLS SQL files are written and statically checked, and the `SupabaseDataStore` adapter compiles cleanly, but no live Supabase project credentials were available in this environment to execute SQL migrations or test live Auth/Storage against Supabase Cloud.
- **Live Gemini API accuracy**: No `GOOGLE_GENERATIVE_AI_API_KEY` was present, so real LLM extraction precision/recall/F1 could not be measured here. Hand-written ground-truth labels must also be written by the team (`eval/manual_labels.template.json`).
- **Live Vercel deployment**: Deployment steps are documented above; actual production hosting requires the team's Vercel and Supabase accounts.
- **Pilot user feedback & prior-art literature review**: Intentionally left blank in `docs/test-report.md` and `docs/prior-art-template.md` for the team to fill with real observations and verified sources.
