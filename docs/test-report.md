# Test Report — Skillify (Winter School Project 19)

**Date of latest automated run:** 2026-12-31 (local Windows build environment, Node v24.19.0, Next.js 15.5.31)  
**Environments verified:** Local Demo Mode (unit, static, and 30-check HTTP/SSR smoke suite) + Live Vercel (`https://skillify-ebon.vercel.app/`), Live Supabase Cloud (`0001`–`0003` + seed + 32 Auth/DB accounts), and Live Gemini API (`gemini-3.5-flash-lite`).

---

## 1. Functional & Automated Tests (Verified)

### 1.1 TypeScript, Lint & Production Build
| Check | Command | Result |
| --- | --- | --- |
| Strict typecheck | `npm run typecheck` | PASS — 0 errors |
| ESLint | `npm run lint` | PASS — 0 errors, 0 warnings |
| Production build | `npm run build` | PASS — 30/30 routes compiled cleanly |

### 1.2 Unit Tests (`npm test` — Vitest v3.2.7)
Result: **3 test files passed, 17/17 tests passed.**
- `tests/unit/scoring.test.ts` (6/6 passed):
  - Self-reported skills count half (`0.5 × level`), demonstrated full (`1.0 × level`), missing `0`.
  - Exact gap score formula `role_weight × max(0, required_level − effective_credit)`.
  - Tie-breaker prefers demonstrated evidence over self-reported on equal credit.
  - Prerequisite-first topological ordering (`HTML/CSS → JavaScript → React / TypeScript → Next.js` and `SQL → PostgreSQL → Supabase`).
  - Zero cycles in the 42-skill prerequisite DAG; deterministic ordering across repeated runs.
  - Catalogue integrity: 20 job descriptions, valid `https://` URLs on all curated resources, valid skill mappings.
- `tests/unit/permissions.test.ts` (5/5 passed):
  - Student data isolation (`stu-001` cannot view `stu-002`).
  - Faculty access and action checks enforced.
  - Students blocked from setting `verifiedByFaculty = true`.
  - Scrypt password hashing verification; HMAC-signed demo session token tampering/escalation rejected.
- `tests/unit/safety.test.ts` (6/6 passed):
  - PII redaction strips names, emails, phones, register numbers, personal profile URLs, and addresses while keeping technical terms.
  - File upload validator rejects 0-byte files, `.exe`, `.svg`, spoofed `.pdf` (missing `%PDF-` magic bytes), files > 5 MB, and binary bytes inside `.txt`.
  - Empty/whitespace input handled cleanly without crashing.
  - Prompt-injection text flagged; non-AI fallback labelled honestly (`isAiGenerated: false`); injection words excluded from candidates.
  - Verbatim evidence snippet verification flags ungrounded quotes.
  - Zod schema rejects malformed LLM JSON payloads, invalid levels, and out-of-range confidence values.

### 1.3 Live Production-Server HTTP & SSR Smoke Checks (`next start` on `127.0.0.1:3099`)
All **30/30** assertions passed against the compiled production build (commit `ce97c8d`):
- Landing page renders exact `Alex Rivera` preview (`SQL & Relational Queries`, gap `40.5`, no employability score)
- Unauthenticated `GET /api/faculty/overview` → `401`; unauthenticated `GET /dashboard` → redirect to `/login`
- Student login (`student.demo@example.edu`) → `200`; `GET /api/faculty/overview` → `403`; `GET /faculty` → redirect away
- All 8 student SSR screens (`/dashboard`, `/profile`, `/roles`, `/approvals`, `/skills`, `/gap-analysis`, `/learning-path`, `/progress`) → `200`
- `GET /api/roles` → `200` (20 synthetic job descriptions)
- Pasted synthetic resume with PII + prompt injection (`POST /api/resumes`) → `201` (`>= 3` PII items redacted, prompt-injection signal detected, pending suggestions queued)
- First review `PATCH /api/suggestions/:id` → `200`; second review on the same item → `409 Conflict` (double-review blocked)
- `POST /api/progress` rejects invalid `resourceId` (`400`) and invalid `skillId` (`400`); repeated completion promotion updates the existing evidence row instead of duplicating it
- Faculty login (`faculty.demo@example.edu`) → `200`; `GET /faculty` renders `30 demo students`; `GET /dashboard` greets `Welcome, Alice` (skips `Dr.`)
- `POST /api/faculty/resources` rejects unknown `skillIds` (`400`)

Earlier smoke run also verified: `GET /api/profile?studentId=stu-002` → `403`, `POST /api/evidence` with `verifiedByFaculty: true` → `403`, spoofed `.pdf` upload → `400`, empty `.txt` upload → `400`, and `POST /api/gap-analysis` snapshot → `201`.

Seed integrity check additionally confirmed: **42** skills, **20** roles (**157** requirements), **51** `https://` curated resources, **30** synthetic students + **2** faculty (**157** evidence rows), **0** broken prerequisites/IDs/URLs, and **0** uncovered gapped skills across all 30 students.

### 1.4 Playwright Browser E2E (`tests/e2e/main-flow.spec.ts`)
- **Status:** Written and typechecked, **NOT executed in this environment** because Playwright Chromium binaries are not installed locally (`%LOCALAPPDATA%\ms-playwright` absent).
- To run on a team machine:
  ```bash
  npx playwright install chromium
  npm run test:e2e
  ```

---

## 2. Privacy & Security Checks (`npm run privacy:check`)
Result: **6/6 static checks passed:**
- Scanned 57 source files: zero `NEXT_PUBLIC_` leaks of server secrets (`SUPABASE_SERVICE_ROLE_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY`, `SESSION_SECRET`).
- Client components (`"use client"`) never reference server-only AI SDK or service-role secrets.
- Row-Level Security enabled on all sensitive tables in `supabase/migrations/0002_rls_and_storage.sql`, with explicit grants/revocations in `supabase/migrations/0003_grants.sql`.
- All non-auth API routes (17 routes total) enforce `requireApiAuth()` or `requireApiFaculty()`.
- `.gitignore` excludes `.env*.local` and `.data/`.
- No numeric employability score or hiring decision logic exists anywhere in `src/`.

*Supabase Cloud note:* Migrations `0001`–`0003` and `seed.sql` are deployed and live with 32 seeded Auth/DB users; cross-user negative RLS tests were executed against the local demo store and API layer (direct cross-JWT Supabase SQL tests can be run manually if needed).

---

## 3. AI Accuracy Evaluation (Real Run — `gemini-3.5-flash-lite`)

| Field | Value |
| --- | --- |
| Model evaluated | `gemini-3.5-flash-lite` (via Vercel AI SDK `generateObject` + Zod) |
| Team annotators | Raj Karunadasan, Sivasakthi Balan, Yadhu |
| Number of labelled samples | 10 (5 resumes + 5 job descriptions, `eval/manual_labels.json`) |
| Micro Precision | **100.00%** (TP=25, FP=0) |
| Micro Recall | **100.00%** (TP=25, FN=0) |
| Micro F1 / Key-skill agreement % | **100.00%** |
| Target >= 85% met? | **PASS** (note: see sample-difficulty caveat below) |
| Non-AI keyword baseline F1 (`--mode=baseline`) | **100.00%** (TP=25, FP=0, FN=0) |

**Honest Evaluation Note:**
- Because these 10 initial samples mention skill names explicitly (e.g. "React", "Python", "SQL", "Power BI", "Docker", "Git"), both `gemini-3.5-flash-lite` and the deterministic dictionary baseline achieved `100.00%` F1. To further stress-test LLM generalization beyond keyword matching, add harder held-out samples with paraphrases, implied skills, or typos.
- **Model-availability bug caught during evaluation:** Running this evaluation revealed that `gemini-2.0-flash` had been retired by Google (`0%` before fix) and `gemini-3.8-flash` timed out past 20s on this endpoint; switching the default model in `src/lib/utils.ts` and `.env.example` to `gemini-3.5-flash-lite` fixed live extraction (~1.7s–3.8s per sample).

Raw evaluation output (`npx tsx --env-file=.env.local scripts/evaluate-extraction.ts`):
```text
Evaluating 10 human-labelled sample(s) using mode=gemini

Sample sample-01 (resume) | TP=4 FP=0 FN=0 | P=100.0% R=100.0% F1=100.0%
Sample sample-02 (resume) | TP=3 FP=0 FN=0 | P=100.0% R=100.0% F1=100.0%
Sample sample-03 (resume) | TP=1 FP=0 FN=0 | P=100.0% R=100.0% F1=100.0%
Sample sample-04 (resume) | TP=3 FP=0 FN=0 | P=100.0% R=100.0% F1=100.0%
Sample sample-05 (resume) | TP=2 FP=0 FN=0 | P=100.0% R=100.0% F1=100.0%
Sample sample-06 (job_description) | TP=3 FP=0 FN=0 | P=100.0% R=100.0% F1=100.0%
Sample sample-07 (job_description) | TP=3 FP=0 FN=0 | P=100.0% R=100.0% F1=100.0%
Sample sample-08 (job_description) | TP=1 FP=0 FN=0 | P=100.0% R=100.0% F1=100.0%
Sample sample-09 (job_description) | TP=3 FP=0 FN=0 | P=100.0% R=100.0% F1=100.0%
Sample sample-10 (job_description) | TP=2 FP=0 FN=0 | P=100.0% R=100.0% F1=100.0%

=== MICRO-AVERAGED SUMMARY (HONEST RESULT) ===
Total TP: 25 | FP: 0 | FN: 0
Precision: 100.00%
Recall:    100.00%
F1 Score:  100.00%
Target (>= 85.0% F1): PASS
```

Raw non-AI baseline output (`npx tsx --env-file=.env.local scripts/evaluate-extraction.ts --mode=baseline`):
```text
Evaluating 10 human-labelled sample(s) using mode=keyword_baseline (NON-AI)

Sample sample-01 (resume) | TP=4 FP=0 FN=0 | P=100.0% R=100.0% F1=100.0%
Sample sample-02 (resume) | TP=3 FP=0 FN=0 | P=100.0% R=100.0% F1=100.0%
Sample sample-03 (resume) | TP=1 FP=0 FN=0 | P=100.0% R=100.0% F1=100.0%
Sample sample-04 (resume) | TP=3 FP=0 FN=0 | P=100.0% R=100.0% F1=100.0%
Sample sample-05 (resume) | TP=2 FP=0 FN=0 | P=100.0% R=100.0% F1=100.0%
Sample sample-06 (job_description) | TP=3 FP=0 FN=0 | P=100.0% R=100.0% F1=100.0%
Sample sample-07 (job_description) | TP=3 FP=0 FN=0 | P=100.0% R=100.0% F1=100.0%
Sample sample-08 (job_description) | TP=1 FP=0 FN=0 | P=100.0% R=100.0% F1=100.0%
Sample sample-09 (job_description) | TP=3 FP=0 FN=0 | P=100.0% R=100.0% F1=100.0%
Sample sample-10 (job_description) | TP=2 FP=0 FN=0 | P=100.0% R=100.0% F1=100.0%

=== MICRO-AVERAGED SUMMARY (HONEST RESULT) ===
Total TP: 25 | FP: 0 | FN: 0
Precision: 100.00%
Recall:    100.00%
F1 Score:  100.00%
Target (>= 85.0% F1): PASS
```

---

## 4. Known Failures & Limitations
1. **Scanned / image-only PDFs:** `unpdf` extracts native text layers only; scanned image resumes return a clear `400` error asking the user to upload a text PDF or paste text (no OCR bundled).
2. **Heuristic name redaction:** `redactPii()` removes known account names, `Name:` fields, emails, phones, register numbers, personal URLs, addresses, and probable 2–4 word header name lines. Unusual formatting or middle-of-paragraph third-party names may slip through — users should inspect the redacted preview.
3. **Offline keyword fallback vs Gemini:** Without `GOOGLE_GENERATIVE_AI_API_KEY`, extraction falls back to a deterministic dictionary matcher clearly labelled `Non-AI keyword helper`. It cannot understand implied skills or paraphrased descriptions.
4. **Local Demo Store concurrency:** `.data/demo-store.json` is meant strictly for single-user local demos/prototyping. Use Supabase Postgres in multi-user production deployments.
5. **Initial local test bugs found and fixed during development:**
   - Learning-path selector previously allowed multi-skill resources to consume a shared resource before reaching `sk-supabase`; fixed in `src/lib/scoring.ts` by preferring single-skill resources first and ensuring gapped skills always get a step.
   - `next/font/google` failed offline builds (`ENOTFOUND fonts.googleapis.com`); replaced with offline-bundled `@fontsource/bricolage-grotesque` and `@fontsource/plus-jakarta-sans` in `src/app/layout.tsx` and `src/app/globals.css`.
   - Demo session cookie `Secure` flag was previously forced when `NODE_ENV === "production"`, blocking `http://127.0.0.1` sessions during `next start`; fixed to match request protocol (`isHttpsRequest`).
   - Full audit (commit `ce97c8d`) also fixed: double-review of suggestions (`409`), duplicate evidence creation on repeated progress completion, unvalidated `skillId` on `/api/progress` and `/api/faculty/resources`, silent Supabase signup insert errors, unmapped suggestion dropdown defaulting, courses/projects requiring manual save, error banners rendered with success styling, and `"Welcome, Dr."` honorific greeting.

---

## 5. Pilot User Feedback (BLANK — Team Must Complete)

| Participant ID (anonymous) | Role (Student / Faculty) | Task Completed? | Usefulness (1–5) | Most Helpful Feature | Confusion / Issue Reported |
| --- | --- | --- | --- | --- | --- |
| `[P1]` | `[BLANK]` | `[BLANK]` | `[BLANK]` | `[BLANK]` | `[BLANK]` |
| `[P2]` | `[BLANK]` | `[BLANK]` | `[BLANK]` | `[BLANK]` | `[BLANK]` |
| `[P3]` | `[BLANK]` | `[BLANK]` | `[BLANK]` | `[BLANK]` | `[BLANK]` |
| `[P4]` | `[BLANK]` | `[BLANK]` | `[BLANK]` | `[BLANK]` | `[BLANK]` |
| `[P5]` | `[BLANK]` | `[BLANK]` | `[BLANK]` | `[BLANK]` | `[BLANK]` |

Summary of pilot observations & follow-up fixes:
`[TEAM TO COMPLETE AFTER REAL USER PILOT]`
