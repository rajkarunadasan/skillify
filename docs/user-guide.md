# Skillify — 2-Page User Guide

**Live app:** https://skillify-ebon.vercel.app/

---

## Page 1 — Student Guide

### Getting Started
1. Open Skillify and click **Open Student Demo** (or **Sign in**).
2. Click the **Student Demo** quick-fill button (`student.demo@example.edu` / `Alex Rivera`), or switch to **Create account** to register a new synthetic learner account (password at least 8 characters; self-signup always receives the `student` role).
3. Press **`Ctrl K`** (or **`Cmd K`** on Mac) anytime to jump directly to any screen.

### Step 1: Build Your Profile & Optionally Upload a Resume (`/profile`)
1. Enter your headline, branch, year, and short bio, then click **Save changes**. **Use synthetic data only** during Winter School testing.
2. Add **Courses** and **Projects** with brief descriptions and tech stacks — entries **save automatically** as soon as you add or remove them.
3. Click **Extract skills** under Projects, upload a `.pdf`, `.txt`, or `.md` resume (max 5 MB), **or** paste resume text directly and click **Redact & Extract Suggestions**.
   - Names, emails, phone numbers, register numbers, personal profile URLs, and addresses are redacted before extraction.
   - A summary shows how many PII items were removed, flags any prompt-injection patterns, and links straight to **Open Review queue**.
4. No Gemini API key? Manual entry always works, and you will see explicitly labelled **Non-AI keyword helper** suggestions.

### Step 2: Review Extracted Suggestions (`/approvals`)
- Extracted skills **never** count automatically.
- For each suggestion, check the **AI / Non-AI origin badge** and quoted source snippet (with verbatim match check).
- Select the mapped taxonomy skill (unmapped items require choosing a skill before approving), adjust the level (`beginner` / `intermediate` / `advanced`), and choose whether it counts as **Self-reported (×0.5)** or **Demonstrated (×1.0)**.
- Click **Approve**, **Edit & approve**, or **Reject**. Already-reviewed items cannot be approved twice (`409 Conflict`).

### Step 3: Select a Target Role (`/roles`)
- Browse or search the 20 synthetic job descriptions and filter by domain.
- Inspect skill weights (`1–5`), mandatory pills, and the source JD text.
- Click **Set as target role** to recalculate your gap analysis and learning path.

### Step 4: Inspect & Correct Your Skill Map (`/skills`)
- Add skills manually anytime without AI.
- **Demonstrated** skills require linked proof (`Project`, `Course`, or `Completed resource`) and count `×1.0`. **Self-reported** skills count `×0.5`.
- Click any chip under **Missing for <Role>** to jump straight to the add form.
- Use the edit icon to correct level, status, title, description, or evidence link; delete entries you no longer want listed.

### Step 5: Read Your Gap Analysis & Learning Path (`/gap-analysis`, `/learning-path`)
- Formula shown on every row: `gap_score = role_weight × max(0, required_level − effective_credit)`.
- Lower total weighted gap means fewer remaining gaps. **Skillify never gives an employability score.**
- Open **Learning Path** (`/learning-path`) to follow curated official resources ordered **prerequisites first**, with a plain-English reason for every step.

---

## Page 2 — Progress Tracking, Faculty Mentor Guide & FAQ

### Step 6: Track Progress & Reassess (`/progress`)
1. Mark curated resources **In progress** or **Completed**.
2. Add a completion note (what you built/practiced) and optional repository/portfolio URL.
3. Tick **Record as demonstrated evidence on completion** to upgrade self-reported or missing skills with linked evidence (repeated saves update the same record rather than duplicating it).
4. Click **Reassess Skill Profile** to store a snapshot in your history table and plot your weighted gap trend (`#1 · Date`, `#2 · Date`, ...).

### Faculty Mentor Guide (`/faculty` — Faculty Role Only)
Students cannot open `/faculty` or call `/api/faculty/*` (enforced server-side with HTTP `403` and Postgres RLS).
1. Sign in via **Faculty Demo** (`faculty.demo@example.edu` / `Dr. Alice Mercer`).
2. **Cohort tab:**
   - View the **Common skill gaps** bar chart across all 30 demo students to plan targeted placement workshops (no employability ranking).
   - Filter students by branch, name, or demo ID.
   - Select any student to inspect their evidence, toggle **Verify**, or adjust skill levels. Every change writes to the immutable audit log.
3. **Target Roles (`/roles`) & Review Queue (`/approvals`):**
   - Faculty can add new synthetic job descriptions and click **Extract JD skills**.
   - Review, edit weights/mandatory flags, and approve or reject JD skill suggestions before they affect role requirements.
4. **Catalogue tab:**
   - Add new verified `https://` official documentation, courses, or project links mapped to valid taxonomy skills.
5. **Audit log tab:**
   - Inspect timestamped records of resume uploads, approvals/rejections, faculty corrections, and reassessment snapshots.

### Troubleshooting & Privacy Reminders
| Issue | What to do |
| --- | --- |
| Upload rejected ("invalid PDF header") | Ensure the file is a real text-based PDF (`.pdf`) or plain text (`.txt`/`.md`), under 5 MB. Scanned image PDFs need pasted text. |
| Footer shows `Manual mode` / Profile shows `Keyword helper active` | Normal without a Gemini key. Manual skill entry and explicitly labelled non-AI keyword suggestions continue to work. Add `GOOGLE_GENERATIVE_AI_API_KEY` for Gemini extraction. |
| Footer shows `Local demo store` | App is persisting locally to `.data/demo-store.json` (or `/tmp/skillify-demo-data` on Vercel). Add Supabase keys and run migrations `0001`–`0003` + `seed.sql` to switch to Postgres + Auth + Storage. |
| Need to reset local demo data | Stop the dev server and delete `.data/` (fresh synthetic seed regenerates automatically on next request). |
| Privacy rule | Never upload real students' personal resumes, phone numbers, or register numbers without institutional approval. |
