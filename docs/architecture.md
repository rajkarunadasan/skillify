# Architecture & Workflow — Skillify (Project 19)

## 1. High-Level System Architecture

```mermaid
flowchart TD
  subgraph Client["Browser (Next.js App Router UI)"]
    SUI["Student Screens: Profile, Roles, Skill Map, Gap Analysis, Learning Path, Progress, Review Queue"]
    FUI["Faculty Dashboard: Cohort Insights, Evidence Review, Catalogue, Audit Log"]
  end

  subgraph Server["Next.js Server (Route Handlers + Server Components)"]
    AUTH["Auth & Role Guard (Supabase Auth SSR / Signed HttpOnly Demo Cookie)"]
    VAL["Upload Validator (ext, MIME, 5MB, %PDF- magic bytes) + Zod Schemas"]
    PDF["unpdf Text Extractor"]
    PII["PII Redactor + Prompt-Injection Detector"]
    AI["Gemini API via Vercel AI SDK (generateObject + Zod)"]
    BASE["Non-AI Keyword Helper Fallback (explicitly labelled)"]
    SCORE["Deterministic Engine: gap = weight × shortfall, Topological Prereq Sort"]
    STORE["DataStore Adapter (SupabaseDataStore / LocalDemoStore)"]
  end

  subgraph Data["Persistence & Privacy Boundary"]
    DB[("Supabase Postgres + Row-Level Security")]
    BUCK[("Private Storage Bucket: resumes")]
    AUDIT[("Immutable audit_log")]
  end

  SUI --> AUTH
  FUI --> AUTH
  AUTH --> VAL
  VAL --> PDF
  PDF --> PII
  PII -->|"Redacted text inside <untrusted_document_data>"| AI
  PII -.->|"If no key or API error"| BASE
  AI -->|"Pending suggestions ONLY"| STORE
  BASE -->|"Pending suggestions ONLY"| STORE
  AUTH --> SCORE
  SCORE -->|"Curated resources only"| STORE
  STORE --> DB
  STORE --> BUCK
  STORE --> AUDIT
```

## 2. End-to-End Process Workflow

```mermaid
flowchart LR
  A["1. Student Profile (courses, projects, optional resume)"] --> B["2. PII Redaction & Untrusted Isolation"]
  B --> C["3. AI / Keyword Skill Suggestion"]
  C --> D["4. Human Approval Queue (Approve / Edit / Reject)"]
  D --> E["5. Target Role Selection (20 JDs)"]
  E --> F["6. Skill Mapping (Demonstrated x1.0 vs Self-Reported x0.5)"]
  F --> G["7. Deterministic Gap Calculation"]
  G --> H["8. Prerequisite-First Learning Path (Curated Catalogue)"]
  H --> I["9. Progress Update & Linked Evidence"]
  I --> J["10. Reassessment Snapshot & Faculty Review"]
```

## 3. Trust Boundaries & Safety Controls
1. **Unauthenticated boundary:** Every non-auth API route calls `requireApiAuth()` (or `requireApiFaculty()`), returning HTTP `401`/`403`. Every Server Component redirects unauthenticated visitors to `/login`, and `/faculty` redirects non-faculty users to `/dashboard`.
2. **Untrusted document boundary:** Resumes and pasted job descriptions are normalized, capped at 50,000 characters, scrubbed of emails/phones/names/register numbers/personal URLs/addresses, scanned for prompt-injection phrases, and wrapped in `<untrusted_document_data>` delimiters before reaching Gemini.
3. **LLM output boundary:** Gemini output is parsed strictly with `llmExtractionOutputSchema` (Zod). Quoted `evidenceSnippet` values are checked against the redacted source text to flag ungrounded quotes. Suspicious skill labels (e.g., containing `ignore`, `system`, `employability`) are dropped.
4. **Human-in-the-loop boundary:** Zero extracted skills are ever added automatically to `skill_evidence` or `role_requirements`. They remain `pending` in `skill_suggestions` until a human approves, edits, or rejects them (double-review blocked with HTTP `409`).
5. **Deterministic ranking & validation boundary:** Gap scoring (`weight × shortfall`, self-reported `×0.5`) and prerequisite-first ordering (Kahn's topological sort) run strictly in TypeScript (`src/lib/scoring.ts`), never via the LLM. Progress promotion deduplicates evidence per `(student, skill, resource)` and catalogue/progress writes validate taxonomy `skillId` membership server-side.
6. **Out-of-scope boundary:** No employability score, placement probability, or hiring decision is computed or displayed anywhere in the system.
7. **Deployment & offline typography:** Live on Vercel (`https://skillify-ebon.vercel.app/`) backed by Supabase Cloud (`0001_initial_schema.sql`, `0002_rls_and_storage.sql`, `0003_grants.sql`) and bundled offline `@fontsource/bricolage-grotesque` + `@fontsource/plus-jakarta-sans` fonts.
