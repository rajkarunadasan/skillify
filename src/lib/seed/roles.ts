import type { RoleProfile, RoleRequirement, SkillLevel } from "@/lib/types";

interface RoleSeedSpec {
  id: string;
  slug: string;
  title: string;
  domain: string;
  experienceLevel: string;
  description: string;
  rawJdText: string;
  requirements: Array<{
    skillId: string;
    requiredLevel: SkillLevel;
    weight: number;
    isMandatory: boolean;
    rationale: string;
  }>;
}

const ROLE_SPECS: RoleSeedSpec[] = [
  {
    id: "role-frontend-jr",
    slug: "frontend-developer-junior",
    title: "Frontend Developer (Junior)",
    domain: "Web Engineering",
    experienceLevel: "Entry / Intern",
    description: "Build accessible, responsive web interfaces using modern React, TypeScript, and CSS.",
    rawJdText: `Role: Frontend Developer (Junior) — Synthetic Placement JD #01
Overview: Join our product engineering team to build responsive web screens from Figma prototypes.
Responsibilities:
- Convert design specs into accessible, mobile-first HTML, CSS, and Tailwind CSS components.
- Implement interactive client flows with JavaScript, TypeScript, and React hooks.
- Consume REST APIs cleanly with loading, empty, and error states.
- Collaborate using Git pull requests and write focused Vitest/Jest unit tests.
Must-Have Skills: HTML & CSS (Intermediate), JavaScript (Intermediate), React (Intermediate), Git & Version Control (Beginner).
Good-to-Have Skills: TypeScript (Intermediate), Tailwind CSS (Intermediate), Web Accessibility (WCAG) (Beginner), Unit Testing (Beginner).`,
    requirements: [
      { skillId: "sk-html-css", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Daily semantic markup and responsive layout work." },
      { skillId: "sk-javascript", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Core language for client interactions and async state." },
      { skillId: "sk-react", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Primary UI framework for product screens." },
      { skillId: "sk-typescript", requiredLevel: "intermediate", weight: 4, isMandatory: false, rationale: "Reduces runtime bugs across shared component props." },
      { skillId: "sk-tailwind", requiredLevel: "intermediate", weight: 3, isMandatory: false, rationale: "Utility-first styling used across our design system." },
      { skillId: "sk-accessibility", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Keyboard navigation, contrast, and ARIA basics required." },
      { skillId: "sk-git", requiredLevel: "beginner", weight: 3, isMandatory: true, rationale: "Team PR workflow and code review collaboration." },
      { skillId: "sk-unit-testing", requiredLevel: "beginner", weight: 2, isMandatory: false, rationale: "Verify key form validation and component logic." },
    ],
  },
  {
    id: "role-fullstack-next",
    slug: "full-stack-developer-nextjs",
    title: "Full-Stack Developer (Next.js)",
    domain: "Web Engineering",
    experienceLevel: "Entry / Graduate",
    description: "Deliver end-to-end features with Next.js App Router, TypeScript, PostgreSQL, and Supabase RLS.",
    rawJdText: `Role: Full-Stack Developer (Next.js) — Synthetic Placement JD #02
Overview: Own small end-to-end features spanning UI screens, server handlers, database policies, and deployment checks.
Requirements:
- Build full-stack routes using Next.js App Router, React, and TypeScript.
- Model relational tables in SQL/PostgreSQL and enforce row-level security with Supabase.
- Validate inputs and protect auth boundaries following OWASP fundamentals.
- Ship with Git, CI/CD checks, and automated Playwright smoke tests.
Must-Have: TypeScript, React, Next.js, SQL, PostgreSQL, Git.`,
    requirements: [
      { skillId: "sk-html-css", requiredLevel: "intermediate", weight: 3, isMandatory: true, rationale: "Foundational responsive layout for pages." },
      { skillId: "sk-javascript", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Underlying runtime language across stack." },
      { skillId: "sk-typescript", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "End-to-end static typing from DB to UI." },
      { skillId: "sk-react", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Component model powering Next.js." },
      { skillId: "sk-nextjs", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "App Router, Server Components, and API routes." },
      { skillId: "sk-sql", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Schema queries, joins, and reporting." },
      { skillId: "sk-postgresql", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Primary relational datastore." },
      { skillId: "sk-supabase", requiredLevel: "intermediate", weight: 4, isMandatory: false, rationale: "Auth, Storage, and RLS access control." },
      { skillId: "sk-git", requiredLevel: "intermediate", weight: 3, isMandatory: true, rationale: "Branching, reviews, and clean history." },
      { skillId: "sk-web-security", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Server-side authz and safe upload handling." },
      { skillId: "sk-e2e-testing", requiredLevel: "beginner", weight: 2, isMandatory: false, rationale: "Verify critical user flows before release." },
    ],
  },
  {
    id: "role-backend-node",
    slug: "backend-developer-nodejs",
    title: "Backend Developer (Node.js)",
    domain: "Backend Engineering",
    experienceLevel: "Entry / Graduate",
    description: "Design reliable REST APIs and relational storage layers using Node.js, Express, and PostgreSQL.",
    rawJdText: `Role: Backend Developer (Node.js) — Synthetic Placement JD #03
Overview: Build maintainable API services backing campus and enterprise web applications.
Requirements:
- Develop RESTful endpoints using Node.js and Express.js with clear OpenAPI contracts.
- Write optimized SQL queries and migrations for PostgreSQL.
- Understand HTTP status codes, CORS, authentication, and basic OWASP security hygiene.
- Write unit tests and containerize local development services with Docker.`,
    requirements: [
      { skillId: "sk-javascript", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Core language for Node services." },
      { skillId: "sk-nodejs", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Server runtime and async I/O." },
      { skillId: "sk-express", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Routing and middleware architecture." },
      { skillId: "sk-networking", requiredLevel: "intermediate", weight: 3, isMandatory: true, rationale: "HTTP, TLS, CORS, and latency troubleshooting." },
      { skillId: "sk-rest-api", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Clean resource modeling and error contracts." },
      { skillId: "sk-sql", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Relational joins and transactions." },
      { skillId: "sk-postgresql", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Production database engine." },
      { skillId: "sk-web-security", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Prevent injection and broken access control." },
      { skillId: "sk-unit-testing", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Test business rules and validators." },
      { skillId: "sk-docker", requiredLevel: "beginner", weight: 2, isMandatory: false, rationale: "Consistent local and CI environments." },
    ],
  },
  {
    id: "role-backend-python",
    slug: "python-backend-developer",
    title: "Python Backend Developer",
    domain: "Backend Engineering",
    experienceLevel: "Entry / Graduate",
    description: "Build typed, documented HTTP services with Python, FastAPI, PostgreSQL, and Docker.",
    rawJdText: `Role: Python Backend Developer — Synthetic Placement JD #04
Overview: Implement data-backed microservices with FastAPI and Pydantic validation.
Requirements:
- Strong Python fundamentals, modular code, and virtual environment discipline.
- Design REST APIs using FastAPI with typed schemas and PostgreSQL persistence.
- Work comfortably in Linux environments with Git and Docker containers.`,
    requirements: [
      { skillId: "sk-python", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Primary backend implementation language." },
      { skillId: "sk-fastapi", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Core service framework with validation." },
      { skillId: "sk-rest-api", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "OpenAPI specs, pagination, and error formats." },
      { skillId: "sk-sql", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Database query fluency." },
      { skillId: "sk-postgresql", requiredLevel: "intermediate", weight: 4, isMandatory: false, rationale: "Relational storage and indexing." },
      { skillId: "sk-linux", requiredLevel: "beginner", weight: 3, isMandatory: true, rationale: "Deployment and local CLI debugging." },
      { skillId: "sk-git", requiredLevel: "beginner", weight: 3, isMandatory: true, rationale: "Version control and PR review." },
      { skillId: "sk-docker", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Repeatable container packaging." },
    ],
  },
  {
    id: "role-data-analyst",
    slug: "data-analyst-junior",
    title: "Data Analyst",
    domain: "Data & Analytics",
    experienceLevel: "Entry / Intern",
    description: "Turn messy operational data into trustworthy SQL queries, clean analyses, and clear dashboards.",
    rawJdText: `Role: Data Analyst — Synthetic Placement JD #05
Overview: Support product and operations teams with accurate metrics, exploratory analysis, and reporting dashboards.
Requirements:
- Write SQL queries with joins, grouping, and window functions.
- Clean and inspect datasets in Python using pandas and NumPy.
- Apply probability and statistics basics before drawing conclusions.
- Communicate findings clearly through Data Visualization and Power BI or Tableau dashboards.`,
    requirements: [
      { skillId: "sk-sql", requiredLevel: "advanced", weight: 5, isMandatory: true, rationale: "Primary tool for extracting and verifying business metrics." },
      { skillId: "sk-statistics", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Avoid spurious conclusions and quantify uncertainty." },
      { skillId: "sk-python", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Scripting repeatable cleaning notebooks." },
      { skillId: "sk-pandas", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Data wrangling, merges, and group analysis." },
      { skillId: "sk-data-viz", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Readable charts without misleading axes." },
      { skillId: "sk-power-bi", requiredLevel: "intermediate", weight: 3, isMandatory: false, rationale: "Interactive KPI dashboards for stakeholders." },
      { skillId: "sk-git", requiredLevel: "beginner", weight: 2, isMandatory: false, rationale: "Version-control analysis scripts and SQL." },
    ],
  },
  {
    id: "role-bi-dev",
    slug: "business-intelligence-developer",
    title: "Business Intelligence Developer",
    domain: "Data & Analytics",
    experienceLevel: "Entry / Graduate",
    description: "Model reporting tables and deliver interactive Power BI and Tableau dashboards backed by SQL.",
    rawJdText: `Role: Business Intelligence Developer — Synthetic Placement JD #06
Overview: Own semantic datasets and executive KPI dashboards for academic and business operations.
Requirements:
- Advanced SQL for metric aggregation and validation.
- Star-schema data modeling and ETL job design.
- Build and maintain dashboards in Power BI and Tableau.
- Solid foundation in PostgreSQL and basic statistics.`,
    requirements: [
      { skillId: "sk-sql", requiredLevel: "advanced", weight: 5, isMandatory: true, rationale: "Complex aggregations and data reconciliation." },
      { skillId: "sk-data-modeling", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Star schemas and clean fact/dimension tables." },
      { skillId: "sk-power-bi", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Primary enterprise dashboard platform." },
      { skillId: "sk-tableau", requiredLevel: "intermediate", weight: 4, isMandatory: false, rationale: "Secondary visual analytics tool for partner teams." },
      { skillId: "sk-postgresql", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Common warehouse/source database." },
      { skillId: "sk-statistics", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Sound metric interpretation and cohort comparisons." },
    ],
  },
  {
    id: "role-data-engineer",
    slug: "data-engineer-junior",
    title: "Data Engineer (Junior)",
    domain: "Data & Analytics",
    experienceLevel: "Entry / Graduate",
    description: "Build idempotent SQL/Python data pipelines, schema checks, and containerized batch workflows.",
    rawJdText: `Role: Data Engineer (Junior) — Synthetic Placement JD #07
Overview: Maintain reliable ETL workflows feeding analytics dashboards and ML experiments.
Requirements:
- Strong SQL, PostgreSQL, and star-schema data modeling.
- Python scripting with pandas for validation and transformation.
- Linux shell proficiency, Git collaboration, and Docker-based pipeline packaging.
- Exposure to AWS cloud storage and scheduling.`,
    requirements: [
      { skillId: "sk-sql", requiredLevel: "advanced", weight: 5, isMandatory: true, rationale: "Core language for transformations and checks." },
      { skillId: "sk-postgresql", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Indexing, bulk loads, and schema constraints." },
      { skillId: "sk-data-modeling", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Idempotent ETL and clean warehouse tables." },
      { skillId: "sk-python", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Pipeline orchestration and validation scripts." },
      { skillId: "sk-pandas", requiredLevel: "intermediate", weight: 3, isMandatory: false, rationale: "Tabular transformation and quality profiling." },
      { skillId: "sk-linux", requiredLevel: "intermediate", weight: 3, isMandatory: true, rationale: "Cron jobs, logs, and remote debugging." },
      { skillId: "sk-docker", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Reproducible batch runners." },
      { skillId: "sk-cloud-aws", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Object storage and IAM permissions." },
    ],
  },
  {
    id: "role-ml-intern",
    slug: "machine-learning-intern",
    title: "Machine Learning Intern",
    domain: "AI & ML",
    experienceLevel: "Intern",
    description: "Prepare datasets, train interpretable scikit-learn baselines, and run honest held-out evaluations.",
    rawJdText: `Role: Machine Learning Intern — Synthetic Placement JD #08
Overview: Support applied ML experiments from exploratory analysis to baseline model evaluation.
Requirements:
- Strong Python, NumPy, and pandas for reproducible feature preparation.
- Probability & statistics foundations (splits, variance, precision/recall/F1).
- Experience training and evaluating models with scikit-learn.
- Familiarity with SQL, Git, and introductory PyTorch is a plus.`,
    requirements: [
      { skillId: "sk-python", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Primary ML experimentation language." },
      { skillId: "sk-numpy", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Array computation and linear algebra ops." },
      { skillId: "sk-pandas", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Dataset cleaning and feature engineering." },
      { skillId: "sk-statistics", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Rigorous splits and unbiased metric reporting." },
      { skillId: "sk-ml", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Core supervised/unsupervised modeling workflow." },
      { skillId: "sk-data-viz", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Inspect error distributions and confusion matrices." },
      { skillId: "sk-deep-learning", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Exposure to neural baselines in PyTorch." },
      { skillId: "sk-git", requiredLevel: "beginner", weight: 2, isMandatory: true, rationale: "Track experiment scripts and configs." },
    ],
  },
  {
    id: "role-ai-app-eng",
    slug: "ai-application-engineer",
    title: "AI Application Engineer",
    domain: "AI & ML",
    experienceLevel: "Entry / Graduate",
    description: "Integrate LLMs safely into web apps with schema validation, PII redaction, and offline evaluation.",
    rawJdText: `Role: AI Application Engineer — Synthetic Placement JD #09
Overview: Build practical, safe AI-assisted features inside full-stack applications.
Requirements:
- Build full-stack endpoints with TypeScript/Next.js or Python/FastAPI.
- Design structured LLM extraction prompts with strict schema validation and fallbacks.
- Apply PII masking, prompt-injection boundaries, and honest precision/recall evaluation.
- Store approved records in PostgreSQL/Supabase with clear audit trails.`,
    requirements: [
      { skillId: "sk-python", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Evaluation scripts and extraction utilities." },
      { skillId: "sk-typescript", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Typed app integration and schema contracts." },
      { skillId: "sk-rest-api", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Safe server-side model gateways." },
      { skillId: "sk-llm-apps", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Prompt framing, structured outputs, and evals." },
      { skillId: "sk-nextjs", requiredLevel: "intermediate", weight: 3, isMandatory: false, rationale: "Full-stack UI and human-review workflows." },
      { skillId: "sk-supabase", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Role-scoped persistence and audit logs." },
      { skillId: "sk-web-security", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Prompt injection and PII protection." },
      { skillId: "sk-unit-testing", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Verify fallback paths and schema guards." },
    ],
  },
  {
    id: "role-devops-trainee",
    slug: "cloud-devops-trainee",
    title: "Cloud & DevOps Trainee",
    domain: "Cloud & DevOps",
    experienceLevel: "Entry / Trainee",
    description: "Automate builds, containerize apps, and manage reproducible cloud infrastructure basics.",
    rawJdText: `Role: Cloud & DevOps Trainee — Synthetic Placement JD #10
Overview: Help engineering teams ship safely with automated CI/CD, containers, and cloud guardrails.
Requirements:
- Solid Linux CLI, networking/HTTP, and Git fundamentals.
- Package applications with Docker and run pipelines via GitHub Actions.
- Core AWS IAM/compute/storage concepts.
- Awareness of Kubernetes, Terraform, and Prometheus monitoring.`,
    requirements: [
      { skillId: "sk-linux", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Everyday server diagnostics and scripting." },
      { skillId: "sk-networking", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "DNS, TLS, subnets, and HTTP troubleshooting." },
      { skillId: "sk-git", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "GitOps workflows and release tagging." },
      { skillId: "sk-docker", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Containerized builds and Compose stacks." },
      { skillId: "sk-ci-cd", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Automated lint, test, and deploy checks." },
      { skillId: "sk-cloud-aws", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Core cloud services and IAM hygiene." },
      { skillId: "sk-kubernetes", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Basic Pod/Service debugging." },
      { skillId: "sk-terraform", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Declarative infrastructure drafts." },
      { skillId: "sk-monitoring", requiredLevel: "beginner", weight: 2, isMandatory: false, rationale: "Health metrics and basic alerts." },
    ],
  },
  {
    id: "role-sre-support",
    slug: "sre-technical-support-associate",
    title: "SRE & Technical Support Associate",
    domain: "Cloud & DevOps",
    experienceLevel: "Entry / Graduate",
    description: "Keep services observable, investigate HTTP/SQL incidents, and document reliable runbooks.",
    rawJdText: `Role: SRE & Technical Support Associate — Synthetic Placement JD #11
Overview: Triage production alerts, reproduce issues carefully, and improve service reliability.
Requirements:
- Linux command line, HTTP networking, and SQL log/data inspection.
- Familiarity with Docker containers and Prometheus monitoring/alerting.
- Basic Python or shell scripting to automate checks.
- Calm incident documentation using Git-hosted runbooks.`,
    requirements: [
      { skillId: "sk-linux", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "System logs, processes, and resource checks." },
      { skillId: "sk-networking", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Diagnose timeouts, TLS, and DNS issues." },
      { skillId: "sk-monitoring", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Metrics dashboards and alert triage." },
      { skillId: "sk-docker", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Inspect failing container deployments." },
      { skillId: "sk-sql", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Verify stuck records and data integrity." },
      { skillId: "sk-python", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Automate diagnostic checks." },
      { skillId: "sk-ci-cd", requiredLevel: "beginner", weight: 2, isMandatory: false, rationale: "Review rollback and deployment pipelines." },
      { skillId: "sk-git", requiredLevel: "beginner", weight: 2, isMandatory: true, rationale: "Maintain runbooks and postmortems." },
    ],
  },
  {
    id: "role-qa-automation",
    slug: "qa-test-automation-engineer",
    title: "QA & Test Automation Engineer",
    domain: "Quality & Security",
    experienceLevel: "Entry / Graduate",
    description: "Design deterministic unit, API, and Playwright end-to-end tests that guard every release.",
    rawJdText: `Role: QA & Test Automation Engineer — Synthetic Placement JD #12
Overview: Partner with developers to catch regressions early across UI, API, and permission boundaries.
Requirements:
- JavaScript and TypeScript proficiency for readable test suites.
- Write unit tests (Vitest/Jest) and browser E2E tests (Playwright).
- Validate REST API contracts and edge cases (empty/bad files, 401/403).
- Run automated suites inside GitHub Actions CI pipelines.`,
    requirements: [
      { skillId: "sk-javascript", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Scripting assertions and fixtures." },
      { skillId: "sk-typescript", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Typed helpers and page objects." },
      { skillId: "sk-unit-testing", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Fast deterministic logic and edge-case checks." },
      { skillId: "sk-e2e-testing", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Full user-journey browser verification." },
      { skillId: "sk-rest-api", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Status codes, validation, and negative tests." },
      { skillId: "sk-ci-cd", requiredLevel: "intermediate", weight: 3, isMandatory: false, rationale: "Automated PR test gates and traces." },
      { skillId: "sk-git", requiredLevel: "beginner", weight: 3, isMandatory: true, rationale: "Collaborate inside code repositories." },
      { skillId: "sk-web-security", requiredLevel: "beginner", weight: 2, isMandatory: false, rationale: "Include authz and bad-upload checks." },
    ],
  },
  {
    id: "role-cybersec-jr",
    slug: "cybersecurity-analyst-junior",
    title: "Cybersecurity Analyst (Junior)",
    domain: "Quality & Security",
    experienceLevel: "Entry / Graduate",
    description: "Assess web applications for OWASP risks, inspect logs on Linux, and strengthen IAM hygiene.",
    rawJdText: `Role: Cybersecurity Analyst (Junior) — Synthetic Placement JD #13
Overview: Support campus and enterprise security reviews, triage alerts, and guide safe coding fixes.
Requirements:
- Strong networking/HTTP fundamentals and Linux CLI fluency.
- Hands-on understanding of OWASP Top 10, access control, XSS, SQLi, and secret hygiene.
- Basic Python scripting for log parsing and checks.
- Understanding of REST API auth, SQL injection patterns, and cloud IAM basics.`,
    requirements: [
      { skillId: "sk-networking", requiredLevel: "advanced", weight: 5, isMandatory: true, rationale: "Packet, DNS, TLS, and HTTP request analysis." },
      { skillId: "sk-web-security", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "OWASP risk review and remediation guidance." },
      { skillId: "sk-linux", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Log inspection and system hardening." },
      { skillId: "sk-rest-api", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Review auth tokens, rate limits, and input bounds." },
      { skillId: "sk-sql", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Recognize injection patterns and verify logs." },
      { skillId: "sk-python", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Write small triage and parsing helpers." },
      { skillId: "sk-cloud-aws", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Least-privilege IAM and bucket privacy." },
      { skillId: "sk-monitoring", requiredLevel: "beginner", weight: 2, isMandatory: false, rationale: "Alert triage and anomaly review." },
    ],
  },
  {
    id: "role-mobile-rn",
    slug: "mobile-developer-react-native",
    title: "Mobile App Developer (React Native)",
    domain: "Web & Mobile",
    experienceLevel: "Entry / Intern",
    description: "Ship clean cross-platform iOS/Android student apps using React Native, TypeScript, and REST APIs.",
    rawJdText: `Role: Mobile App Developer (React Native) — Synthetic Placement JD #14
Overview: Build accessible, offline-tolerant mobile experiences powered by shared TypeScript code.
Requirements:
- Strong JavaScript, React, and React Native fundamentals.
- TypeScript typing for navigation routes and API payloads.
- REST API consumption, Git workflow, and basic Figma spec handoff.`,
    requirements: [
      { skillId: "sk-javascript", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Core language for mobile logic." },
      { skillId: "sk-react", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Component and hook model." },
      { skillId: "sk-react-native", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Cross-platform mobile UI and navigation." },
      { skillId: "sk-typescript", requiredLevel: "intermediate", weight: 4, isMandatory: false, rationale: "Safer props and API response types." },
      { skillId: "sk-rest-api", requiredLevel: "beginner", weight: 3, isMandatory: true, rationale: "Consume backend data reliably." },
      { skillId: "sk-ui-design", requiredLevel: "beginner", weight: 2, isMandatory: false, rationale: "Follow Figma component spacing and flows." },
      { skillId: "sk-git", requiredLevel: "beginner", weight: 3, isMandatory: true, rationale: "Branching and app release reviews." },
    ],
  },
  {
    id: "role-ui-ux-eng",
    slug: "ui-ux-design-engineer",
    title: "UI/UX Engineer",
    domain: "Web & Mobile",
    experienceLevel: "Entry / Intern",
    description: "Bridge Figma prototyping and accessible React/Tailwind frontend implementation.",
    rawJdText: `Role: UI/UX Engineer — Synthetic Placement JD #15
Overview: Prototype clear user journeys in Figma and implement polished, WCAG-friendly React components.
Requirements:
- Wireframing, design systems, and interactive prototypes in Figma.
- Strong HTML, CSS, Tailwind CSS, and WCAG accessibility fundamentals.
- Practical React and JavaScript skills to ship production components.
- Git basics for working inside product repositories.`,
    requirements: [
      { skillId: "sk-ui-design", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Wireframes, component variants, and usability tests." },
      { skillId: "sk-html-css", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Pixel-accurate semantic layouts." },
      { skillId: "sk-tailwind", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Consistent design tokens in code." },
      { skillId: "sk-accessibility", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Contrast, focus states, keyboard & ARIA support." },
      { skillId: "sk-javascript", requiredLevel: "beginner", weight: 3, isMandatory: true, rationale: "Interactive component states." },
      { skillId: "sk-react", requiredLevel: "beginner", weight: 4, isMandatory: false, rationale: "Deliver reusable UI library pieces." },
      { skillId: "sk-git", requiredLevel: "beginner", weight: 2, isMandatory: false, rationale: "Collaborate via PR previews." },
    ],
  },
  {
    id: "role-dba-jr",
    slug: "database-administrator-junior",
    title: "Database Administrator (Junior)",
    domain: "Backend Engineering",
    experienceLevel: "Entry / Graduate",
    description: "Tune PostgreSQL queries, design safe migrations, enforce RLS, and manage backups.",
    rawJdText: `Role: Database Administrator (Junior) — Synthetic Placement JD #16
Overview: Ensure relational database reliability, query performance, and access hygiene.
Requirements:
- Strong SQL query writing, schema normalization, and PostgreSQL administration.
- Indexing, EXPLAIN plans, constraints, and data modeling best practices.
- Linux shell proficiency and understanding of RLS/Supabase access models.
- Awareness of backup verification, Docker, and Prometheus monitoring.`,
    requirements: [
      { skillId: "sk-sql", requiredLevel: "advanced", weight: 5, isMandatory: true, rationale: "Diagnostic queries, joins, and migrations." },
      { skillId: "sk-postgresql", requiredLevel: "advanced", weight: 5, isMandatory: true, rationale: "Core managed relational database." },
      { skillId: "sk-data-modeling", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Normalization, constraints, and safe evolution." },
      { skillId: "sk-linux", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Server tuning, cron backups, and logs." },
      { skillId: "sk-supabase", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Postgres RLS and auth-scoped policies." },
      { skillId: "sk-web-security", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Least privilege and credential hygiene." },
      { skillId: "sk-monitoring", requiredLevel: "beginner", weight: 2, isMandatory: false, rationale: "Track slow queries and disk pressure." },
    ],
  },
  {
    id: "role-api-integration",
    slug: "api-integration-engineer",
    title: "API & Integration Engineer",
    domain: "Backend Engineering",
    experienceLevel: "Entry / Graduate",
    description: "Design OpenAPI specs, connect third-party webhooks securely, and test integration contracts.",
    rawJdText: `Role: API & Integration Engineer — Synthetic Placement JD #17
Overview: Connect institutional systems reliably via well-documented REST APIs and webhook handlers.
Requirements:
- Deep comfort with HTTP/networking and OpenAPI REST design.
- Build adapters in Node.js/Express or Python/FastAPI.
- Verify signatures, rate limits, and auth safety (OWASP).
- Automate contract/unit tests and read SQL payloads.`,
    requirements: [
      { skillId: "sk-networking", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "TLS, redirects, retries, and webhook delivery." },
      { skillId: "sk-rest-api", requiredLevel: "advanced", weight: 5, isMandatory: true, rationale: "Core OpenAPI design and error handling." },
      { skillId: "sk-nodejs", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Primary integration adapter runtime." },
      { skillId: "sk-express", requiredLevel: "intermediate", weight: 3, isMandatory: false, rationale: "Lightweight webhook service layer." },
      { skillId: "sk-web-security", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Token hygiene and payload validation." },
      { skillId: "sk-unit-testing", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Contract checks against mocked responses." },
      { skillId: "sk-sql", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Audit sync state and idempotency keys." },
      { skillId: "sk-git", requiredLevel: "beginner", weight: 2, isMandatory: true, rationale: "Version specs alongside code." },
    ],
  },
  {
    id: "role-embedded-iot",
    slug: "embedded-iot-software-intern",
    title: "Embedded & IoT Software Intern",
    domain: "Systems & Hardware",
    experienceLevel: "Intern",
    description: "Write reliable C++ microcontroller code, interface sensors, and relay telemetry over HTTP.",
    rawJdText: `Role: Embedded & IoT Software Intern — Synthetic Placement JD #18
Overview: Prototype campus sensor nodes and stream readings safely to monitoring backends.
Requirements:
- C++ programming fundamentals, memory discipline, and Linux tooling.
- Arduino/microcontroller interfacing (GPIO, serial, I2C/SPI sensors).
- Basic computer networking/HTTP for gateway telemetry.
- Git version control and Python scripts for test log inspection.`,
    requirements: [
      { skillId: "sk-cpp", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Firmware memory and timing control." },
      { skillId: "sk-embedded-c", requiredLevel: "intermediate", weight: 5, isMandatory: true, rationale: "Microcontroller loops and sensor protocols." },
      { skillId: "sk-linux", requiredLevel: "beginner", weight: 4, isMandatory: true, rationale: "Cross-compilation and serial consoles." },
      { skillId: "sk-networking", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Gateway HTTP telemetry basics." },
      { skillId: "sk-python", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Quick test harnesses and CSV inspection." },
      { skillId: "sk-git", requiredLevel: "beginner", weight: 2, isMandatory: true, rationale: "Firmware version tracking." },
    ],
  },
  {
    id: "role-systems-cpp",
    slug: "systems-cpp-programmer-junior",
    title: "Systems / C++ Programmer (Junior)",
    domain: "Systems & Hardware",
    experienceLevel: "Entry / Graduate",
    description: "Solve performance-critical problems with modern C++, data structures, algorithms, and Linux.",
    rawJdText: `Role: Systems / C++ Programmer (Junior) — Synthetic Placement JD #19
Overview: Contribute to low-latency backend libraries, command-line tooling, and build pipelines.
Requirements:
- Strong Data Structures & Algorithms and complexity reasoning.
- Modern C++ (STL, RAII, smart pointers) on Linux environments.
- Git collaboration and basic networking/container familiarity.`,
    requirements: [
      { skillId: "sk-cpp", requiredLevel: "advanced", weight: 5, isMandatory: true, rationale: "Core implementation language and memory safety." },
      { skillId: "sk-dsa", requiredLevel: "advanced", weight: 5, isMandatory: true, rationale: "Efficient data layouts and runtime guarantees." },
      { skillId: "sk-linux", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Compilers, profiling, and shell tooling." },
      { skillId: "sk-networking", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Socket and protocol basics." },
      { skillId: "sk-git", requiredLevel: "intermediate", weight: 3, isMandatory: true, rationale: "Clean commit and review discipline." },
      { skillId: "sk-docker", requiredLevel: "beginner", weight: 2, isMandatory: false, rationale: "Reproducible build environments." },
    ],
  },
  {
    id: "role-product-eng-intern",
    slug: "product-engineering-intern",
    title: "Product Engineering Intern",
    domain: "Web Engineering",
    experienceLevel: "Intern",
    description: "Rapidly turn student/user needs into working web prototypes with strong fundamentals and iteration.",
    rawJdText: `Role: Product Engineering Intern — Synthetic Placement JD #20
Overview: Work across small teams to go from problem statement to testable web prototype in days.
Requirements:
- Solid DSA/problem-solving habits and clean Git collaboration.
- Practical HTML/CSS, JavaScript/TypeScript, and React or Next.js experience.
- Comfort querying SQL tables and consuming REST APIs.
- Bonus: Figma wireframing and Playwright smoke tests.`,
    requirements: [
      { skillId: "sk-dsa", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Core problem decomposition." },
      { skillId: "sk-git", requiredLevel: "intermediate", weight: 3, isMandatory: true, rationale: "Rapid team collaboration and PRs." },
      { skillId: "sk-html-css", requiredLevel: "intermediate", weight: 3, isMandatory: true, rationale: "Clean usable interfaces." },
      { skillId: "sk-javascript", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Interactive client logic." },
      { skillId: "sk-react", requiredLevel: "intermediate", weight: 4, isMandatory: true, rationale: "Componentized prototype delivery." },
      { skillId: "sk-sql", requiredLevel: "beginner", weight: 3, isMandatory: true, rationale: "Persist and inspect prototype data." },
      { skillId: "sk-rest-api", requiredLevel: "beginner", weight: 3, isMandatory: false, rationale: "Connect UI to backend handlers." },
      { skillId: "sk-ui-design", requiredLevel: "beginner", weight: 2, isMandatory: false, rationale: "Sketch flows quickly before coding." },
      { skillId: "sk-e2e-testing", requiredLevel: "beginner", weight: 2, isMandatory: false, rationale: "Catch regressions before demos." },
    ],
  },
];

export const SEED_ROLES: RoleProfile[] = ROLE_SPECS.map((r, idx) => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  domain: r.domain,
  experienceLevel: r.experienceLevel,
  description: r.description,
  rawJdText: r.rawJdText,
  sourceLabel: `Synthetic Placement JD #${String(idx + 1).padStart(2, "0")}`,
  isSynthetic: true,
  createdBy: null,
  createdAt: "2026-12-28T09:00:00.000Z",
}));

export const SEED_ROLE_REQUIREMENTS: RoleRequirement[] = ROLE_SPECS.flatMap((r) =>
  r.requirements.map((req, idx) => ({
    id: `req-${r.slug}-${idx + 1}`,
    roleId: r.id,
    skillId: req.skillId,
    requiredLevel: req.requiredLevel,
    weight: req.weight,
    isMandatory: req.isMandatory,
    rationale: req.rationale,
  }))
);
