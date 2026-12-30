# Extraction Accuracy Evaluation (Honest Human-Labelled Benchmark)

The Winter School Project 19 acceptance criterion is:
> **At least 85% agreement on extracted key skills against manual labels.**

## Rules
1. **Write labels by hand.** Do NOT ask an LLM to generate ground-truth labels.
2. **Use synthetic or anonymized text only.** Never paste real identifiable student resumes.
3. **Report the real score honestly** — even if Precision, Recall, or F1 is below 85%.
4. Keep evaluation samples separate from prompt engineering / tuning examples.

## How to run
1. Copy `eval/manual_labels.template.json` to `eval/manual_labels.json`.
2. Fill in 10–20 synthetic resumes and/or job descriptions, list exact taxonomy slugs from `src/lib/seed/skills.ts` in `expectedSkillSlugs`, and set `"verifiedByHuman": true`.
3. Optionally have two teammates label independently to note inter-annotator agreement.
4. Run against Gemini (requires `GOOGLE_GENERATIVE_AI_API_KEY` in `.env.local`):
   ```bash
   npm run eval
   ```
5. Or benchmark the transparent non-AI dictionary baseline separately:
   ```bash
   npm run eval:baseline
   ```
6. Paste the raw script output verbatim into `docs/test-report.md` under **AI Accuracy Evaluation**.
