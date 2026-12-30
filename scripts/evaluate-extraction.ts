/**
 * Evaluates skill extraction against HAND-WRITTEN manual labels.
 * Computes exact TP, FP, FN, Precision, Recall, F1, and per-sample agreement.
 * NEVER fabricates labels or hides scores below 85%.
 *
 * Usage:
 *   npm run eval             -> uses Gemini if GOOGLE_GENERATIVE_AI_API_KEY is set
 *   npm run eval:baseline    -> runs transparent non-AI keyword matcher baseline
 */
import fs from "fs";
import path from "path";
import { extractSkillSuggestions } from "../src/lib/extractor";
import { SEED_SKILLS } from "../src/lib/seed/skills";
import { isGeminiConfigured } from "../src/lib/utils";
import type { SuggestionOwnerType } from "../src/lib/types";

interface LabelledSample {
  id: string;
  ownerType: SuggestionOwnerType;
  text: string;
  expectedSkillSlugs: string[];
  verifiedByHuman: boolean;
  notes?: string;
}

interface LabelFile {
  annotators?: string[];
  samples: LabelledSample[];
}

async function main() {
  const args = process.argv.slice(2);
  const modeArg = args.find((a) => a.startsWith("--mode="))?.split("=")[1];
  const fileArg = args.find((a) => a.startsWith("--file="))?.split("=")[1];

  const forceBaseline = modeArg === "baseline";
  const labelPath = path.resolve(
    process.cwd(),
    fileArg || path.join("eval", "manual_labels.json")
  );

  if (!fs.existsSync(labelPath)) {
    console.log("No manual label file found at:", labelPath);
    console.log(
      "Copy eval/manual_labels.template.json -> eval/manual_labels.json, write labels by hand (set verifiedByHuman: true), and re-run."
    );
    console.log("Refusing to fabricate AI-generated ground-truth labels.");
    process.exit(0);
  }

  if (!forceBaseline && !isGeminiConfigured()) {
    console.error(
      "GOOGLE_GENERATIVE_AI_API_KEY is not set. Set it to evaluate Gemini, or run `npm run eval:baseline` to evaluate the non-AI dictionary baseline separately."
    );
    process.exit(1);
  }

  const data = JSON.parse(fs.readFileSync(labelPath, "utf8")) as LabelFile;
  const activeSamples = (data.samples ?? []).filter(
    (s) =>
      s.verifiedByHuman === true &&
      Array.isArray(s.expectedSkillSlugs) &&
      s.expectedSkillSlugs.length > 0 &&
      !s.text.startsWith("[PASTE ")
  );

  if (activeSamples.length === 0) {
    console.log(
      "Found 0 human-verified samples in",
      labelPath,
      "(ensure verifiedByHuman is true and expectedSkillSlugs is non-empty)."
    );
    process.exit(0);
  }

  const skillIdToSlug = new Map(SEED_SKILLS.map((s) => [s.id, s.slug]));
  const validSlugs = new Set(SEED_SKILLS.map((s) => s.slug));

  let totalTp = 0;
  let totalFp = 0;
  let totalFn = 0;

  console.log(
    `Evaluating ${activeSamples.length} human-labelled sample(s) using mode=${
      forceBaseline ? "keyword_baseline (NON-AI)" : "gemini"
    }\n`
  );

  for (const sample of activeSamples) {
    const unknown = sample.expectedSkillSlugs.filter((sl) => !validSlugs.has(sl));
    if (unknown.length > 0) {
      console.warn(`  [WARN] ${sample.id}: unknown skill slugs ignored: ${unknown.join(", ")}`);
    }
    const expected = new Set(
      sample.expectedSkillSlugs
        .map((s) => s.toLowerCase().trim())
        .filter((s) => validSlugs.has(s))
    );

    const res = await extractSkillSuggestions({
      rawText: sample.text,
      ownerType: sample.ownerType,
      skills: SEED_SKILLS,
      allowKeywordFallback: false,
      forceMode: forceBaseline ? "baseline" : "gemini",
    });

    if (res.mode === "unavailable" && res.notice) {
      console.error(`  [ERROR] ${sample.id}: ${res.notice}`);
    }

    const predicted = new Set(
      res.candidates
        .map((c) => (c.skillId ? skillIdToSlug.get(c.skillId) : null))
        .filter((s): s is string => Boolean(s))
    );

    const tp = Array.from(predicted).filter((s) => expected.has(s)).length;
    const fp = Array.from(predicted).filter((s) => !expected.has(s)).length;
    const fn = Array.from(expected).filter((s) => !predicted.has(s)).length;

    totalTp += tp;
    totalFp += fp;
    totalFn += fn;

    const p = tp + fp === 0 ? 0 : tp / (tp + fp);
    const r = tp + fn === 0 ? 0 : tp / (tp + fn);
    const f1 = p + r === 0 ? 0 : (2 * p * r) / (p + r);

    console.log(
      `Sample ${sample.id} (${sample.ownerType}) | TP=${tp} FP=${fp} FN=${fn} | P=${(p * 100).toFixed(1)}% R=${(r * 100).toFixed(1)}% F1=${(f1 * 100).toFixed(1)}%`
    );
    if (fp > 0) {
      console.log(
        `  Extra (FP):   ${Array.from(predicted)
          .filter((s) => !expected.has(s))
          .join(", ")}`
      );
    }
    if (fn > 0) {
      console.log(
        `  Missed (FN):  ${Array.from(expected)
          .filter((s) => !predicted.has(s))
          .join(", ")}`
      );
    }
  }

  const microP = totalTp + totalFp === 0 ? 0 : totalTp / (totalTp + totalFp);
  const microR = totalTp + totalFn === 0 ? 0 : totalTp / (totalTp + totalFn);
  const microF1 =
    microP + microR === 0 ? 0 : (2 * microP * microR) / (microP + microR);

  console.log("\n=== MICRO-AVERAGED SUMMARY (HONEST RESULT) ===");
  console.log(`Total TP: ${totalTp} | FP: ${totalFp} | FN: ${totalFn}`);
  console.log(`Precision: ${(microP * 100).toFixed(2)}%`);
  console.log(`Recall:    ${(microR * 100).toFixed(2)}%`);
  console.log(`F1 Score:  ${(microF1 * 100).toFixed(2)}%`);
  console.log(
    `Target (>= 85.0% F1): ${microF1 >= 0.85 ? "PASS" : "BELOW TARGET — report honestly and investigate errors"}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
