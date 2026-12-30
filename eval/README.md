# Extraction Accuracy Evaluation (Honest Human-Labelled Benchmark)

The Winter School Project 19 acceptance criterion is:
> **At least 85% agreement on extracted key skills against manual labels.**

## Rules
1. **Write labels by hand.** Do NOT ask an LLM to generate ground-truth labels.
2. **Use synthetic or anonymized text only.** Never paste real identifiable student resumes.
3. **Report the real score honestly** — even if Precision, Recall, or F1 is below 85%.
4. Keep evaluation samples separate from prompt engineering / tuning examples.

## Current Status & How to Run
`eval/manual_labels.json` is already populated with 10 synthetic samples (5 resumes + 5 job descriptions) labelled by **Raj Karunadasan, Sivasakthi Balan, and Yadhu**.
1. To expand or re-label, edit `eval/manual_labels.json` (or start fresh from `eval/manual_labels.template.json`), list exact taxonomy slugs from `src/lib/seed/skills.ts` in `expectedSkillSlugs`, and set `"verifiedByHuman": true`.
2. Run against Gemini (`gemini-3.5-flash-lite` by default; requires `GOOGLE_GENERATIVE_AI_API_KEY` in `.env.local`):
   ```bash
   npm run eval
   ```
3. Benchmark the transparent non-AI dictionary baseline separately:
   ```bash
   npm run eval:baseline
   ```
4. Record raw script output verbatim in `docs/test-report.md` under **AI Accuracy Evaluation**.
