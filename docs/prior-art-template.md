# Prior-Art Comparison & Novelty Template (Winter School Project 19)

> **Important:** Per handbook rules, **do not invent papers, authors, URLs, DOIs, or capability claims.** All prior-art records below are intentionally left blank for the team to verify by reading primary sources (original paper, official product docs, or open-source repository).

## 1. Search Question
`[TEAM TO COMPLETE — e.g. "How do existing skill-gap and career-readiness platforms map student project/coursework evidence to role requirements, distinguish self-reported from demonstrated skills, and generate explainable prerequisite-ordered learning paths?"]`

## 2. Keyword Groups & Search Strings
| Keyword Group | Terms (`OR`) |
| --- | --- |
| Problem / task | `[e.g. "skill gap analysis" OR "competency mapping" OR "skill matching"]` |
| User / context | `[e.g. undergraduate OR student OR "career readiness" OR placement]` |
| Method / technology | `[e.g. "large language model" OR "resume parsing" OR "knowledge graph" OR prerequisite]` |
| Desired function | `[e.g. "learning path recommendation" OR "curriculum recommendation" OR "evidence-based"]` |

Recorded search strings (at least 3):
1. `[TEAM TO FILL]`
2. `[TEAM TO FILL]`
3. `[TEAM TO FILL]`

## 3. Search Log
| Date | Source / Database | Search Query | Filters | Useful Results / Notes |
| --- | --- | --- | --- | --- |
| `[YYYY-MM-DD]` | `[Google Scholar / IEEE Xplore / ACM DL / Official Product Docs / GitHub]` | `[Exact query]` | `[Year/type]` | `[Notes]` |
| `[YYYY-MM-DD]` | `[Source]` | `[Exact query]` | `[Filters]` | `[Notes]` |
| `[YYYY-MM-DD]` | `[Source]` | `[Exact query]` | `[Filters]` | `[Notes]` |

## 4. Prior-Art Comparison Matrix (minimum 3 verified sources)
| Existing System / Paper | Reference (Author, Year, URL/DOI, Accessed Date) | Main Features | AI / Technology | Evidence / Evaluation | Limitation or Gap | Our Proposed Improvement |
| --- | --- | --- | --- | --- | --- | --- |
| **Prior art 1:** `[BLANK]` | `[BLANK — verify primary source]` | `[BLANK]` | `[BLANK]` | `[BLANK]` | `[BLANK]` | `[BLANK]` |
| **Prior art 2:** `[BLANK]` | `[BLANK — verify primary source]` | `[BLANK]` | `[BLANK]` | `[BLANK]` | `[BLANK]` | `[BLANK]` |
| **Prior art 3:** `[BLANK]` | `[BLANK — verify primary source]` | `[BLANK]` | `[BLANK]` | `[BLANK]` | `[BLANK]` | `[BLANK]` |

## 5. Evidence-Supported Gap Statement
`[TEAM TO COMPLETE after inspecting all 3+ primary sources and interviewing the placement cell / project owner + at least 5 students.]`

## 6. Defensible Novelty Statement (Handbook Template)
> "Existing systems such as `[A]`, `[B]` and `[C]` provide `[features already available]`. However, they do not adequately address `[specific, evidence-supported gap]` for `[target users/context]`. Our project proposes `[evidence-backed skill mapping distinguishing self-reported vs demonstrated skills, PII-redacted human-approved extraction, and deterministic prerequisite-first curated recommendations without employability scoring]`. We will evaluate the improvement using `[held-out hand-labelled resume/JD set + student pilot]` and `[precision, recall, F1, task completion time / usefulness rating]`."

## 7. Measurable Objectives
| Gap / User Need | Proposed Feature | How It Will Be Tested | Success Measure |
| --- | --- | --- | --- |
| `[e.g. Manual skill entry takes effort / misses JD skills]` | PII-redacted extraction + human approval queue | Hand-labelled held-out set (`npm run eval`) | `>= 85%` agreement (report real score honestly) |
| `[e.g. Generic course lists ignore weak prerequisites]` | Deterministic prerequisite-first ranking from curated catalogue | Unit tests + pilot student feedback | 100% curated links; `[pilot rating target]` |
| `[e.g. Unverified self-ratings inflate readiness]` | Self-reported `×0.5` vs Demonstrated `×1.0` + faculty verification | Unit tests + faculty review workflow | `[Team target]` |

## 8. Verified References
- `[Reference 1 — Author(s), "Title," Venue, Year, DOI/URL, Date accessed]`
- `[Reference 2]`
- `[Reference 3]`
