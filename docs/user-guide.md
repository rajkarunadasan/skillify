# SkillPath — 2-Page User Guide

---

## Page 1 — Student Guide

### Getting Started
1. Open the app and click **Open Prototype** → **Sign in**.
2. In Local Demo Mode, use the **Student Demo** button (`student.demo@example.edu`) or switch to **Student Signup** to create a synthetic learner account (self-signup always receives the `student` role).

### Step 1: Build Your Profile & Optionally Upload a Resume (`/profile`)
1. Enter your headline, branch, year, and short bio. **Use synthetic data only** during Winter School testing.
2. Add **Courses** and **Projects** with brief descriptions and tech stacks, then click **Save Profile Changes**.
3. Optionally upload a `.pdf`, `.txt`, or `.md` resume (max 5 MB) **or** paste resume text directly, then click **Redact & Extract Suggestions**.
   - Names, emails, phone numbers, register numbers, personal profile URLs, and addresses are redacted before extraction.
   - A summary shows exactly how many PII items were removed and flags any suspicious prompt-injection text.
4. No Gemini API key? Manual entry always works; you will also see explicitly labelled **Non-AI keyword helper** suggestions.

### Step 2: Review Extracted Suggestions (`/approvals`)
- Extracted skills **never** count automatically.
- For each suggestion, check the **AI / Non-AI origin badge** and quoted source snippet (with verbatim match verification).
- Adjust the mapped skill, level (`beginner` / `intermediate` / `advanced`), and whether it counts as **Self-reported (×0.5)** or **Demonstrated (×1.0)**.
- Click **Approve**, **Edit & Approve**, or **Reject**.

### Step 3: Select a Target Role (`/roles`)
- Browse or search the 20 synthetic job descriptions and filter by domain.
- Inspect skill weights (`1–5`), mandatory tags, and the source JD text.
- Click **Set as Target Role** to recalculate your gap analysis and learning path.

### Step 4: Inspect & Correct Your Skill Map (`/skills`)
- Add skills manually anytime without AI.
- **Demonstrated** skills (project/course/verified evidence) count `×1.0`. **Self-reported** skills count `×0.5`.
- Use the edit icon to correct any level, status, or evidence link; delete entries you no longer want listed.

### Step 5: Read Your Gap Analysis & Learning Path (`/gap-analysis`, `/learning-path`)
- Formula shown on every row: `gap_score = role_weight × max(0, required_level − effective_credit)`.
- Lower total weighted gap means fewer remaining gaps. **SkillPath never gives an employability score.**
- Open **Learning Path** to follow curated official resources ordered **prerequisites first**, with the exact reason for each step.

---

## Page 2 — Progress Tracking, Faculty Mentor Guide & FAQ

### Step 6: Track Progress & Reassess (`/progress`)
1. Mark curated resources **In progress** or **Completed**.
2. Add a completion note (what you built/practiced) and optional repository/portfolio URL.
3. Tick **When marking Completed, log as Demonstrated evidence** to upgrade self-reported or missing skills with linked evidence.
4. Click **Reassess Skill Profile** to store a snapshot in your history table and plot your weighted gap trend over time.

### Faculty Mentor Guide (`/faculty` — Faculty Role Only)
Students cannot open `/faculty` or call `/api/faculty/*` (enforced server-side with HTTP `403` and Postgres RLS).
1. Sign in via **Faculty Demo** (`faculty.demo@example.edu`).
2. **Cohort & Review tab:**
   - View the **Most Common Skill Gaps Across Cohort** bar chart to plan targeted placement workshops. (The dashboard deliberately avoids employability ranking.)
   - Filter students by branch, name, or synthetic register ID.
   - Select any student to inspect their evidence, toggle **Verify**, or adjust skill levels. Every change writes to the immutable audit log.
3. **Target Roles (`/roles`) & Review Queue (`/approvals`):**
   - Faculty can add new synthetic job descriptions and click **Extract JD Skills to Queue**.
   - Review, edit weights/mandatory flags, and approve or reject JD skill suggestions before they affect role requirements.
4. **Curated Catalogue tab:**
   - Add new verified `https://` official documentation, courses, or project links mapped to skills.
5. **Audit Log tab:**
   - Inspect timestamped records of resume uploads, approvals/rejections, faculty corrections, and reassessment snapshots.

### Troubleshooting & Privacy Reminders
| Issue | What to do |
| --- | --- |
| Upload rejected ("invalid PDF header") | Ensure the file is a real text-based PDF (`.pdf`) or plain text (`.txt`/`.md`), under 5 MB. Scanned image PDFs need pasted text. |
| "No Gemini Key" badge shown | Normal in offline mode. Use manual skill entry or clearly labelled non-AI keyword suggestions. Add `GOOGLE_GENERATIVE_AI_API_KEY` in `.env.local` for Gemini extraction. |
| "Local Demo Store" amber banner | App is persisting locally to `.data/demo-store.json`. Add Supabase keys in `.env.local` and run migrations to use Postgres + Auth + Storage. |
| Need to reset demo data | Stop the dev server and delete `.data/demo-store.json` (regenerates fresh synthetic seed data on next run). |
| Privacy rule | Never upload real students' personal resumes, phone numbers, or register numbers without institutional approval. |
