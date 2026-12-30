# Test Report — SkillPath (Winter School Project 19)

**Date of automated run:** 2026-12-31 (local Windows build environment, Node v24.19.0, Next.js 15.5.31)  
**Mode tested:** Local Demo Mode (no live Supabase Cloud or Gemini API key configured in this environment).

---

## 1. Functional & Automated Tests (Verified)

### 1.1 TypeScript, Lint & Production Build
| Check | Command | Result |
| --- | --- | --- |
| Strict typecheck | `npm run typecheck` | PASS — 0 errors |
| ESLint | `npm run lint` | PASS — 0 errors, 0 warnings |
| Production build | `npm run build` | PASS — 29/29 routes compiled cleanly |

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

### 1.3 Live Production-Server HTTP & SSR Checks (`next start` on `127.0.0.1:3199`)
All **24/24** live assertions passed against the compiled production build:
- Unauthenticated `GET /api/faculty/overview` → `401`
- Student login (`student.demo@example.edu`) → `200`
- Student `GET /api/faculty/overview` → `403`
- Student `GET /api/profile?studentId=stu-002` → `403`
- Student `POST /api/evidence` with `verifiedByFaculty: true` → `403`
- `GET /api/roles` → `200` (20 synthetic job descriptions)
- Spoofed fake `.pdf` upload to `POST /api/resumes` → `400`
- Empty 0-byte `.txt` upload to `POST /api/resumes` → `400`
- Pasted synthetic resume with PII + prompt injection → `201` (4 PII items redacted, `ignore-instructions` flagged, 3 skills queued as `pending`)
- `POST /api/gap-analysis` snapshot → `201` (total gap `40.5` saved)
- All 8 student SSR screens (`/dashboard`, `/profile`, `/roles`, `/skills`, `/gap-analysis`, `/learning-path`, `/progress`, `/approvals`) → `200`
- Student `GET /faculty` → `307` redirect to `/dashboard`
- Faculty login (`faculty.demo@example.edu`) → `200`
- Faculty `GET /api/faculty/overview` → `200` (`totalStudents: 30`)
- Faculty SSR `GET /faculty` → `200`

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
- Scanned 55 source files: zero `NEXT_PUBLIC_` leaks of server secrets (`SUPABASE_SERVICE_ROLE_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY`, `SESSION_SECRET`).
- Client components (`"use client"`) never reference server-only AI SDK or service-role secrets.
- Row-Level Security enabled on all sensitive tables in `supabase/migrations/0002_rls_and_storage.sql`.
- All non-auth API routes (17 routes total) enforce `requireApiAuth()` or `requireApiFaculty()`.
- `.gitignore` excludes `.env*.local` and `.data/`.
- No numeric employability score or hiring decision logic exists anywhere in `src/`.

*Not yet tested live:* Supabase Cloud Postgres RLS enforcement and private Storage bucket policies (requires a provisioned Supabase project).

---

## 3. AI Accuracy Evaluation (BLANK — Team Must Complete)

> **Do NOT invent results or generate ground-truth labels with AI.** Follow `eval/README.md` to write `eval/manual_labels.json` by hand, then run `npm run eval` (with `GOOGLE_GENERATIVE_AI_API_KEY` set) and paste raw output here.

| Field | Value |
| --- | --- |
| Model evaluated | `[BLANK — e.g. gemini-2.0-flash]` |
| Manual annotator names | `[BLANK]` |
| Number of hand-labelled samples | `[BLANK]` |
| Inter-annotator agreement (optional) | `[BLANK]` |
| Micro Precision | `[BLANK]` |
| Micro Recall | `[BLANK]` |
| Micro F1 / Key-skill agreement % | `[BLANK]` |
| Target >= 85% met? | `[BLANK — report honestly even if below 85%]` |
| Non-AI keyword baseline F1 (`npm run eval:baseline`) | `[BLANK]` |

Raw evaluation output:
```text
[PASTE VERBATIM OUTPUT OF `npm run eval` HERE]
```

---

## 4. Known Failures & Limitations
1. **Scanned / image-only PDFs:** `unpdf` extracts native text layers only; scanned image resumes return a clear `400` error asking the user to upload a text PDF or paste text (no OCR bundled).
2. **Heuristic name redaction:** `redactPii()` removes known account names, `Name:` fields, emails, phones, register numbers, personal URLs, addresses, and probable 2–4 word header name lines. Unusual formatting or middle-of-paragraph third-party names may slip through — users should inspect the redacted preview.
3. **Offline keyword fallback vs Gemini:** Without `GOOGLE_GENERATIVE_AI_API_KEY`, extraction falls back to a deterministic dictionary matcher clearly labelled `Non-AI keyword helper`. It cannot understand implied skills or paraphrased descriptions.
4. **Local Demo Store concurrency:** `.data/demo-store.json` is meant strictly for single-user local demos/prototyping. Use Supabase Postgres in multi-user production deployments.
5. **Initial local test bugs found and fixed during development:**
   - Learning-path selector previously allowed multi-skill resources to consume a shared resource before reaching `sk-supabase`; fixed in `src/lib/scoring.ts` by preferring single-skill resources first and ensuring gapped skills always get a step.
   - `next/font/google` failed offline builds (`ENOTFOUND fonts.googleapis.com`); replaced with offline-safe system font stacks in `src/app/layout.tsx` and `src/app/globals.css`.
   - Demo session cookie `Secure` flag was previously forced when `NODE_ENV === "production"`, blocking `http://127.0.0.1` sessions during `next start`; fixed to match request protocol (`isHttpsRequest`).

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
