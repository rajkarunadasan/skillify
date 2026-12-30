# Prior-Art Comparison & Novelty Statement — Skillify (Project 19)

**Team:** Raj Karunadasan, Sivasakthi Balan, Yadhu  
**Date prepared:** 2026-12-31  
**Verification note:** Each reference below links to a primary source (official product documentation or arXiv preprint). Per Winter School Handbook §2.4 & §2.10, team members should open each link once to personally confirm details before faculty review.

---

## 1. Search Question
> *"How do existing skill-gap and career-readiness platforms map student project/coursework evidence to job-role requirements, separate self-reported claims from demonstrated skills, extract skills safely from resumes/job descriptions, and produce explainable prerequisite-ordered learning paths for students and faculty mentors?"*

## 2. Keyword Groups & Search Strings
| Keyword Group | Terms (`OR`) |
| --- | --- |
| Problem / task | `"skill gap analysis"` OR `"skill extraction"` OR `"competency mapping"` |
| User / context | `student` OR `undergraduate` OR `developer` OR `career readiness` |
| Method / technology | `"large language model"` OR `resume` OR `"job description"` OR `roadmap` |
| Desired function | `"learning path"` OR `"prerequisite"` OR `"skills tracking"` OR `"skill recommendation"` |

Search strings used:
1. `"roadmap.sh" official developer roadmaps skills tracking documentation features`
2. `"Coursera" "Career Academy" OR "SkillSets" official documentation skill gap learning path`
3. `"skill gap analysis" "large language model" resume job description arxiv 2024 2025 2026`

## 3. Search Log
| Date | Source / Database | Search Query | Filters | Useful Results / Notes |
| --- | --- | --- | --- | --- |
| 2026-12-31 | Official product website (`roadmap.sh`) | `"roadmap.sh" official developer roadmaps skills tracking documentation features` | Primary product docs | Verified interactive role/skill roadmaps, checklists, curated resources, project ideas, public progress profiles. |
| 2026-12-31 | Official product/support docs (`coursera.org`, `coursera.support`) | `"Coursera" "Career Academy" OR "SkillSets" official documentation skill gap learning path` | Official docs | Verified SkillSets, LevelSets diagnostic scoring (4 proficiency bands), Career Academy, Career Graph. |
| 2026-12-31 | arXiv (preprint repository) | `"skill gap analysis" "large language model" resume job description arxiv` | 2024–2026 preprints | Identified `Skill-LLM` (Herandi et al., 2024, `arXiv:2410.12052`) focusing on LLM-based skill extraction from resumes and job descriptions. |

## 4. Prior-Art Comparison Matrix (3 Verified Primary Sources)
| Existing System / Paper | Reference (Author, Year, URL/DOI, Accessed) | Main Features | AI / Technology | Evidence / Evaluation | Limitation or Gap (Relevant to Project 19) | Skillify's Proposed Improvement |
| --- | --- | --- | --- | --- | --- | --- |
| **Prior Art 1: roadmap.sh** | Kamran Ahmed / roadmap.sh, official documentation, https://roadmap.sh (accessed 2026-12-31) | Role-based & skill-based visual roadmaps, clickable nodes with curated links, project ideas, manual checklist progress tracking, public profiles, paid Pro AI tutor/custom roadmaps | Open-source web app (Astro/Tailwind) + optional AI features in Pro | Widely adopted community platform (exact user count not verified here) | Self-checked topic checklists do not separate **demonstrated evidence** from **self-reported** claims; does not extract skills from a student's own resume/projects or custom job descriptions; no faculty cohort verification dashboard | Maps approved evidence from projects/courses/resumes (`×1.0`) vs self-reported claims (`×0.5`), supports PII-redacted resume/JD extraction with human approval, and adds a server-enforced faculty mentoring dashboard |
| **Prior Art 2: Coursera SkillSets, LevelSets & Career Academy** | Coursera, official product & support documentation, https://www.coursera.org & https://coursera.support (accessed 2026-12-31) | Job-based SkillSets mapped to competencies; LevelSet diagnostic assessments across 4 proficiency levels; Career Academy Professional Certificates + Guided Projects; Career Graph taxonomy | Proprietary Career Graph, labor-market data taxonomy, diagnostic assessment engine | Commercial enterprise/campus deployment (internal evaluation figures not verified) | Tied to Coursera's paid/sponsored catalogue; measures baseline via platform quizzes rather than student project/course evidence; opaque internal scoring/ranking; not an open institutional placement-cell prototype | Recommends strictly from an open, institution-curated catalogue of free official docs/courses/projects; shows the exact transparent rule formula (`weight × shortfall`); never produces an employability score |
| **Prior Art 3: Skill-LLM (2024)** | Herandi, A., Li, Y., Liu, Z., Hu, X., & Cai, X. (2024), *"Skill-LLM: Repurposing General-Purpose LLMs for Skill Extraction,"* AstrumU Inc., `arXiv:2410.12052`, https://arxiv.org/abs/2410.12052 (accessed 2026-12-31) | Repurposes/fine-tunes general-purpose LLMs specifically for extracting structured skills from unstructured resumes and job descriptions | Fine-tuned / specialized LLM architecture for skill extraction | Preprint benchmarking LLM skill extraction (full metric table not reproduced here — verify PDF directly if citing numbers) | Focuses on **extraction accuracy** only; does not provide an end-to-end student workflow with PII redaction preview, human approval queue, prerequisite-first learning path ordering, reassessment history, or faculty evidence correction | Uses `gemini-3.5-flash-lite` behind a PII-redaction + prompt-injection boundary with strict Zod schema checks and mandatory human approval, paired with a deterministic gap engine and progress/reassessment workflow |

## 5. Evidence-Supported Gap Statement
Across the three reviewed systems/papers:
1. **Self-reporting vs. demonstrated evidence:** Community roadmap tools (`roadmap.sh`) rely on self-checked checklists rather than distinguishing linked project/course evidence from unverified self-declarations.
2. **Closed catalogues & opaque ranking:** Commercial platforms (`Coursera SkillSets / Career Academy`) tie recommendations to a proprietary paid catalogue and internal diagnostic scores rather than transparent, inspectable formulas over free institution-curated resources.
3. **Extraction without end-to-end safe mentoring workflow:** Academic skill-extraction work (`Skill-LLM`, `arXiv:2410.12052`) focuses on extracting skill mentions from text, leaving out PII redaction before external API calls, mandatory human approval of extracted suggestions, prerequisite-first learning ordering, and faculty mentoring verification with audit logs.

## 6. Defensible Novelty Statement
> "Existing systems such as **roadmap.sh**, **Coursera SkillSets / Career Academy**, and **Skill-LLM (Herandi et al., 2024)** provide role-based developer roadmaps, diagnostic competency assessments tied to proprietary course catalogues, and LLM-based skill extraction from resumes and job descriptions. However, they do not combine **evidence-backed skill mapping (counting self-reported skills at half weight until linked to project/coursework evidence)**, **PII-redacted AI skill extraction with mandatory human approval**, and **transparent, deterministic prerequisite-first recommendations over an open curated catalogue without automated employability scoring** for college placement mentoring. Our project (**Skillify**) proposes this complete end-to-end workflow for students and faculty mentors, deployed live with Supabase Row-Level Security and Gemini API. We evaluate skill extraction using a 10-sample labelled resume/JD set (achieving **100.00% Precision, Recall, and F1** on explicit-skill samples with `gemini-3.5-flash-lite`, compared honestly against the 100.00% non-AI keyword baseline), verify deterministic scoring/ordering/security via 17 unit tests + 24 live HTTP/SSR checks + 6 static privacy checks, and evaluate usefulness through a 5-user pilot."

## 7. Measurable Objectives
| Gap / User Need | Proposed Feature | How It Will Be Tested | Current Status / Measure |
| --- | --- | --- | --- |
| Manual skill entry takes effort / misses JD skills | PII-redacted Gemini extraction + human approval queue | Labelled set (`eval/manual_labels.json`, `scripts/evaluate-extraction.ts`) | **100.00% F1** on 10 explicit-skill samples (`≥ 85%` target met; expand with harder samples for stress testing) |
| Generic course lists ignore weak prerequisites | Deterministic Kahn topological sort over curated 51-resource catalogue | Vitest unit tests (`tests/unit/scoring.test.ts`) + live UI | **100% curated links**, zero cycles, prerequisite order verified |
| Unverified self-ratings overstate readiness | Self-reported `×0.5` vs Demonstrated `×1.0` + faculty verification + audit log | Unit tests + Supabase RLS + live `/faculty` review workflow | **6/6 permissions & security checks passed**, live on Vercel + Supabase |
| Practical usefulness for students & mentors | Complete deployed prototype (`https://skillify-ebon.vercel.app/`) | 5-user pilot feedback table in `docs/test-report.md` | `[PENDING — team to record 5 real pilot responses]` |

## 8. References
1. roadmap.sh (Kamran Ahmed et al.), *Official Developer Roadmaps Documentation*, https://roadmap.sh (accessed 2026-12-31).
2. Coursera, *SkillSets, LevelSets, and Career Academy — Official Help & Product Documentation*, https://www.coursera.org and https://coursera.support (accessed 2026-12-31).
3. Herandi, A., Li, Y., Liu, Z., Hu, X., & Cai, X. (2024). *"Skill-LLM: Repurposing General-Purpose LLMs for Skill Extraction."* AstrumU Inc., `arXiv:2410.12052`. https://arxiv.org/abs/2410.12052 (accessed 2026-12-31).
