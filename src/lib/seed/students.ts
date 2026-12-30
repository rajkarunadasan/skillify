import type {
  AppUser,
  ProgressRecord,
  SkillEvidence,
  SkillLevel,
  StudentProfile,
} from "@/lib/types";

/**
 * 2 generic demo faculty accounts + 30 generic demo student profiles.
 * Classic programmer placeholder names & @example.edu emails (strictly synthetic).
 */
export const SEED_FACULTY: AppUser[] = [
  {
    id: "fac-001",
    email: "faculty.demo@example.edu",
    fullName: "Dr. Alice Mercer",
    role: "faculty",
    department: "Placement & Training Cell",
    registerNo: null,
    isSynthetic: true,
    createdAt: "2026-12-20T09:00:00.000Z",
  },
  {
    id: "fac-002",
    email: "mentor.demo@example.edu",
    fullName: "Prof. Bob Carter",
    role: "faculty",
    department: "Information Technology",
    registerNo: null,
    isSynthetic: true,
    createdAt: "2026-12-20T09:05:00.000Z",
  },
];

interface SyntheticStudentSpec {
  idx: number;
  name: string;
  email: string;
  branch: string;
  year: number;
  targetRoleId: string;
  headline: string;
  bio: string;
  courses: Array<{ code: string; title: string; grade: string; term: string }>;
  projects: Array<{ title: string; desc: string; stack: string[] }>;
  demonstrated: Array<[string, SkillLevel, string]>;
  selfReported: Array<[string, SkillLevel, string]>;
}

const STUDENT_SPECS: SyntheticStudentSpec[] = [
  {
    idx: 1,
    name: "Alex Rivera",
    email: "student.demo@example.edu",
    branch: "IT",
    year: 3,
    targetRoleId: "role-fullstack-next",
    headline: "3rd-year IT student aiming for Full-Stack Web roles",
    bio: "Built campus notice-board and library tracker apps using React and SQL. Looking for a clear step-by-step plan for TypeScript, Next.js, and Supabase RLS.",
    courses: [
      { code: "IT301", title: "Web Technologies", grade: "A", term: "Sem 5" },
      { code: "IT302", title: "Database Management Systems", grade: "A-", term: "Sem 5" },
      { code: "CS204", title: "Data Structures", grade: "B+", term: "Sem 4" },
    ],
    projects: [
      {
        title: "Notice Board Web App",
        desc: "Responsive web board with search filters built in HTML, CSS, JavaScript, and React.",
        stack: ["HTML", "CSS", "JavaScript", "React"],
      },
      {
        title: "Library Book Tracker",
        desc: "Relational SQL schema tracking borrowed copies, due dates, and fines.",
        stack: ["SQL", "Git"],
      },
    ],
    demonstrated: [
      ["sk-html-css", "intermediate", "Notice Board Web App responsive layout"],
      ["sk-javascript", "intermediate", "Notice Board client state & search"],
      ["sk-sql", "intermediate", "Library Book Tracker normalized schema"],
      ["sk-git", "intermediate", "Team repository PR workflow"],
    ],
    selfReported: [
      ["sk-react", "intermediate", "Used hooks in lab mini-project; no automated tests yet"],
      ["sk-typescript", "beginner", "Completed intro reading, not yet applied in a project"],
      ["sk-postgresql", "beginner", "Practiced basic psql queries"],
    ],
  },
  {
    idx: 2,
    name: "Sam Chen",
    email: "sam.chen@example.edu",
    branch: "CSE",
    year: 4,
    targetRoleId: "role-frontend-jr",
    headline: "Final-year CSE student focused on accessible UI",
    bio: "Enjoys Figma design systems and clean React component libraries.",
    courses: [
      { code: "CS401", title: "Human-Computer Interaction", grade: "A+", term: "Sem 7" },
      { code: "CS302", title: "Web Engineering", grade: "A", term: "Sem 6" },
    ],
    projects: [
      {
        title: "Shuttle Timetable UI",
        desc: "Mobile-first timetable built with React, TypeScript, and Tailwind CSS.",
        stack: ["React", "TypeScript", "Tailwind CSS"],
      },
    ],
    demonstrated: [
      ["sk-html-css", "advanced", "Shuttle Timetable responsive CSS"],
      ["sk-javascript", "intermediate", "Async schedule filtering"],
      ["sk-react", "intermediate", "Reusable route cards and hooks"],
      ["sk-tailwind", "intermediate", "Design token styling"],
      ["sk-git", "intermediate", "GitHub PR history"],
    ],
    selfReported: [
      ["sk-typescript", "intermediate", "Typed component props"],
      ["sk-accessibility", "beginner", "Checked color contrast manually"],
    ],
  },
  {
    idx: 3,
    name: "Jordan Lee",
    email: "jordan.lee@example.edu",
    branch: "AIDS",
    year: 3,
    targetRoleId: "role-ml-intern",
    headline: "Data Science undergraduate exploring ML evaluation",
    bio: "Interested in clean baselines, tabular modeling, and reproducible notebooks.",
    courses: [
      { code: "AD301", title: "Probability & Statistics", grade: "A", term: "Sem 4" },
      { code: "AD304", title: "Machine Learning Lab", grade: "A-", term: "Sem 5" },
    ],
    projects: [
      {
        title: "Demand Baseline Estimator",
        desc: "Cleaned 8 weeks of sample counts in pandas and benchmarked regression baselines.",
        stack: ["Python", "pandas", "NumPy", "scikit-learn"],
      },
    ],
    demonstrated: [
      ["sk-python", "intermediate", "Demand Baseline scripts"],
      ["sk-numpy", "intermediate", "Vectorized feature arrays"],
      ["sk-pandas", "intermediate", "Data cleaning and grouping"],
      ["sk-git", "beginner", "Notebook version history"],
    ],
    selfReported: [
      ["sk-ml", "intermediate", "Built baseline regression in lab"],
      ["sk-statistics", "intermediate", "Coursework in hypothesis testing"],
      ["sk-data-viz", "beginner", "Basic Matplotlib plots"],
    ],
  },
  {
    idx: 4,
    name: "Taylor Brooks",
    email: "taylor.brooks@example.edu",
    branch: "IT",
    year: 4,
    targetRoleId: "role-data-analyst",
    headline: "Analytics enthusiast turning SQL data into clear KPIs",
    bio: "Prefers clean tables and honest visual storytelling.",
    courses: [
      { code: "IT305", title: "Database Systems", grade: "A+", term: "Sem 5" },
      { code: "MA202", title: "Applied Statistics", grade: "A", term: "Sem 4" },
    ],
    projects: [
      {
        title: "Event Attendance Dashboard",
        desc: "Aggregated synthetic attendance logs with SQL joins and Power BI slicers.",
        stack: ["SQL", "Power BI"],
      },
    ],
    demonstrated: [
      ["sk-sql", "intermediate", "Multi-table attendance aggregations"],
      ["sk-power-bi", "intermediate", "Interactive department slicer dashboard"],
      ["sk-statistics", "intermediate", "Cohort trend calculations"],
    ],
    selfReported: [
      ["sk-python", "beginner", "Basic scripting for CSV cleanup"],
      ["sk-pandas", "beginner", "Followed intro guide"],
    ],
  },
  {
    idx: 5,
    name: "Casey Morgan",
    email: "casey.morgan@example.edu",
    branch: "CSE",
    year: 3,
    targetRoleId: "role-backend-node",
    headline: "Backend-leaning CSE student building Node APIs",
    bio: "Enjoys database design, authentication, and writing predictable REST handlers.",
    courses: [
      { code: "CS303", title: "Computer Networks", grade: "A-", term: "Sem 5" },
      { code: "CS304", title: "DBMS Lab", grade: "A", term: "Sem 5" },
    ],
    projects: [
      {
        title: "Room Booking REST API",
        desc: "Express REST service backed by PostgreSQL preventing double-booked rooms.",
        stack: ["Node.js", "Express.js", "PostgreSQL"],
      },
    ],
    demonstrated: [
      ["sk-javascript", "intermediate", "Async API handlers"],
      ["sk-nodejs", "intermediate", "Room Booking runtime"],
      ["sk-express", "intermediate", "Validation and route middleware"],
      ["sk-sql", "intermediate", "Constraint-backed booking tables"],
      ["sk-postgresql", "beginner", "Local schema migrations"],
    ],
    selfReported: [
      ["sk-rest-api", "intermediate", "Documented endpoints in README"],
      ["sk-networking", "beginner", "Coursework on TCP/HTTP"],
      ["sk-docker", "beginner", "Ran sample Compose file"],
    ],
  },
  {
    idx: 6,
    name: "Riley Patel",
    email: "riley.patel@example.edu",
    branch: "ECE",
    year: 3,
    targetRoleId: "role-embedded-iot",
    headline: "ECE student combining Arduino sensors with C++ firmware",
    bio: "Works on low-power environmental monitors and reliable serial debugging.",
    courses: [
      { code: "EC301", title: "Microcontrollers & Interfacing", grade: "A+", term: "Sem 5" },
      { code: "CS102", title: "C & C++ Programming", grade: "A", term: "Sem 2" },
    ],
    projects: [
      {
        title: "Air Quality Sensor Node",
        desc: "Read CO2 and temperature over I2C on Arduino and logged readings over serial.",
        stack: ["C++", "Arduino"],
      },
    ],
    demonstrated: [
      ["sk-cpp", "intermediate", "Ring-buffer firmware logger"],
      ["sk-embedded-c", "intermediate", "I2C sensor interfacing"],
    ],
    selfReported: [
      ["sk-linux", "beginner", "Basic bash usage in lab"],
      ["sk-git", "beginner", "Uploaded sketches to repo"],
    ],
  },
  {
    idx: 7,
    name: "Jamie Park",
    email: "jamie.park@example.edu",
    branch: "CSE",
    year: 4,
    targetRoleId: "role-devops-trainee",
    headline: "Aspiring DevOps trainee focused on Linux and containers",
    bio: "Enjoys automating repetitive test and deploy steps.",
    courses: [
      { code: "CS308", title: "Operating Systems", grade: "A", term: "Sem 5" },
      { code: "CS312", title: "Cloud Computing Basics", grade: "A-", term: "Sem 6" },
    ],
    projects: [
      {
        title: "Containerized Portal Stack",
        desc: "Docker Compose stack with automated GitHub Actions lint and test workflows.",
        stack: ["Linux", "Docker", "GitHub Actions", "Git"],
      },
    ],
    demonstrated: [
      ["sk-linux", "intermediate", "Shell scripts and systemd debugging"],
      ["sk-git", "intermediate", "Branch protection and release tags"],
      ["sk-docker", "intermediate", "Multi-stage container builds"],
      ["sk-ci-cd", "beginner", "GitHub Actions build workflow"],
    ],
    selfReported: [
      ["sk-networking", "intermediate", "DNS and reverse-proxy basics"],
      ["sk-cloud-aws", "beginner", "Sandbox S3/IAM practice"],
    ],
  },
  {
    idx: 8,
    name: "Avery Kim",
    email: "avery.kim@example.edu",
    branch: "IT",
    year: 2,
    targetRoleId: "role-frontend-jr",
    headline: "2nd-year IT student starting web development",
    bio: "Completed HTML/CSS fundamentals and excited to learn JavaScript and React.",
    courses: [{ code: "IT201", title: "Web Design Basics", grade: "A-", term: "Sem 3" }],
    projects: [
      {
        title: "Static Portfolio Template",
        desc: "Responsive semantic HTML/CSS portfolio template with placeholder copy.",
        stack: ["HTML", "CSS"],
      },
    ],
    demonstrated: [["sk-html-css", "beginner", "Static semantic portfolio page"]],
    selfReported: [
      ["sk-javascript", "beginner", "Started online exercises"],
      ["sk-git", "beginner", "Created first repository"],
    ],
  },
  {
    idx: 9,
    name: "Quinn Foster",
    email: "quinn.foster@example.edu",
    branch: "CSE",
    year: 4,
    targetRoleId: "role-cybersec-jr",
    headline: "Final-year CSE student exploring web application security",
    bio: "Practices OWASP labs and builds defensive checklists for student projects.",
    courses: [
      { code: "CS405", title: "Network Security", grade: "A", term: "Sem 7" },
      { code: "CS303", title: "Computer Networks", grade: "A+", term: "Sem 5" },
    ],
    projects: [
      {
        title: "Upload Validator Demo",
        desc: "Reviewed file-type spoofing, magic-byte validation, and authz boundary tests.",
        stack: ["Linux", "OWASP", "Python"],
      },
    ],
    demonstrated: [
      ["sk-networking", "intermediate", "HTTP & TLS packet lab reports"],
      ["sk-linux", "intermediate", "Log triage shell scripts"],
      ["sk-web-security", "intermediate", "Upload Validator security checklist"],
    ],
    selfReported: [
      ["sk-rest-api", "beginner", "Tested API status codes"],
      ["sk-python", "intermediate", "Automation scripts"],
    ],
  },
  {
    idx: 10,
    name: "Drew Alvarez",
    email: "drew.alvarez@example.edu",
    branch: "IT",
    year: 3,
    targetRoleId: "role-qa-automation",
    headline: "Detail-oriented IT student interested in QA automation",
    bio: "Enjoys testing edge cases and keeping suites fast and readable.",
    courses: [{ code: "IT306", title: "Software Testing & Quality", grade: "A", term: "Sem 6" }],
    projects: [
      {
        title: "Form Validation Test Suite",
        desc: "Automated Vitest assertions and initial Playwright flows for sample forms.",
        stack: ["JavaScript", "Vitest", "Playwright"],
      },
    ],
    demonstrated: [
      ["sk-javascript", "intermediate", "Async test helpers"],
      ["sk-unit-testing", "intermediate", "Vitest boundary cases"],
      ["sk-git", "beginner", "CI branch testing"],
    ],
    selfReported: [
      ["sk-e2e-testing", "beginner", "Recorded basic Playwright spec"],
      ["sk-rest-api", "beginner", "Tested payloads manually"],
    ],
  },
  ...([
    [11, "Maya Lin", "maya.lin@example.edu", "CSE", 3, "role-backend-python", "3rd-year CSE student building Python APIs", [["sk-python", "intermediate", "Course automation scripts"], ["sk-sql", "intermediate", "Library DBMS mini-project"]], [["sk-fastapi", "beginner", "Built hello-world endpoint"], ["sk-git", "beginner", "Basic commits"]]],
    [12, "Noah Grant", "noah.grant@example.edu", "AIDS", 4, "role-ai-app-eng", "Final-year AI student focusing on safe LLM apps", [["sk-python", "intermediate", "Text extraction lab"], ["sk-rest-api", "intermediate", "FastAPI wrapper"], ["sk-llm-apps", "beginner", "Structured JSON prompt prototype"]], [["sk-typescript", "beginner", "Learning types"], ["sk-web-security", "beginner", "Read prompt-injection notes"]]],
    [13, "Liam Davis", "liam.davis@example.edu", "IT", 4, "role-data-engineer", "IT senior moving from SQL analytics to ETL pipelines", [["sk-sql", "advanced", "Normalized analytics schema"], ["sk-postgresql", "intermediate", "Indexed batch tables"], ["sk-python", "intermediate", "CSV ETL script"]], [["sk-data-modeling", "beginner", "Studied star schemas"], ["sk-docker", "beginner", "Pulled Postgres image"]]],
    [14, "Emma Wilson", "emma.wilson@example.edu", "IT", 3, "role-ui-ux-eng", "UI-minded student bridging Figma and Tailwind", [["sk-ui-design", "intermediate", "Figma clickable prototype"], ["sk-html-css", "intermediate", "Responsive cards"], ["sk-tailwind", "intermediate", "Starter club website"]], [["sk-accessibility", "beginner", "Reviewed contrast ratios"], ["sk-react", "beginner", "Follow-along tutorial"]]],
    [15, "Lucas Meyer", "lucas.meyer@example.edu", "ECE", 4, "role-systems-cpp", "ECE final-year preparing for systems C++ roles", [["sk-cpp", "intermediate", "Data structure implementations"], ["sk-dsa", "intermediate", "Lab problem-set submissions"]], [["sk-linux", "beginner", "Used GCC on Ubuntu"], ["sk-git", "beginner", "Basic repo workflow"]]],
    [16, "Chloe Bennett", "chloe.bennett@example.edu", "CSE", 3, "role-mobile-rn", "Building cross-platform reminder app prototypes", [["sk-javascript", "intermediate", "Web todo app"], ["sk-react", "intermediate", "Component state practice"], ["sk-git", "beginner", "Feature branch workflow"]], [["sk-react-native", "beginner", "Expo starter template"], ["sk-typescript", "beginner", "Basic interfaces"]]],
    [17, "Mason Scott", "mason.scott@example.edu", "IT", 4, "role-bi-dev", "Interested in KPI reporting and warehouse schemas", [["sk-sql", "intermediate", "Coursework joins & views"], ["sk-power-bi", "beginner", "Mini KPI dashboard"]], [["sk-tableau", "beginner", "Imported sample CSV"], ["sk-data-modeling", "beginner", "Read normalization chapter"]]],
    [18, "Zoe Adams", "zoe.adams@example.edu", "AIDS", 3, "role-data-analyst", "Data-driven student exploring visual storytelling", [["sk-python", "intermediate", "Survey cleanup notebook"], ["sk-pandas", "intermediate", "EDA lab project"], ["sk-data-viz", "intermediate", "Matplotlib report charts"]], [["sk-sql", "beginner", "Completed intro queries"], ["sk-statistics", "intermediate", "Semester probability course"]]],
    [19, "Ethan Clark", "ethan.clark@example.edu", "CSE", 2, "role-product-eng-intern", "2nd-year CSE student exploring full-stack prototyping", [["sk-html-css", "beginner", "Simple landing page"], ["sk-dsa", "beginner", "Arrays & linked lists lab"]], [["sk-javascript", "beginner", "DOM exercises"], ["sk-git", "beginner", "GitHub desktop basics"]]],
    [20, "Mia Turner", "mia.turner@example.edu", "IT", 3, "role-api-integration", "Focused on REST APIs and reliable webhooks", [["sk-networking", "intermediate", "HTTP lab exercises"], ["sk-rest-api", "intermediate", "OpenAPI events spec"], ["sk-nodejs", "beginner", "Simple JSON endpoint"]], [["sk-express", "beginner", "Starter router"], ["sk-unit-testing", "beginner", "Tried Vitest examples"]]],
    [21, "Owen Wright", "owen.wright@example.edu", "CSE", 4, "role-dba-jr", "Database-focused student practicing PostgreSQL tuning", [["sk-sql", "advanced", "Complex reporting queries"], ["sk-postgresql", "intermediate", "EXPLAIN & indexing lab"], ["sk-linux", "intermediate", "Cron backup script"]], [["sk-data-modeling", "intermediate", "ER modeling project"], ["sk-supabase", "beginner", "Explored RLS docs"]]],
    [22, "Lily Hall", "lily.hall@example.edu", "ECE", 3, "role-sre-support", "ECE student pivoting toward SRE and observability", [["sk-linux", "intermediate", "Shell automation assignment"], ["sk-networking", "intermediate", "TCP/UDP lab analysis"]], [["sk-docker", "beginner", "Ran sample container"], ["sk-monitoring", "beginner", "Read Prometheus intro"]]],
    [23, "Caleb Green", "caleb.green@example.edu", "IT", 4, "role-fullstack-next", "IT senior upgrading from React to Next.js App Router", [["sk-html-css", "intermediate", "Registration form UI"], ["sk-javascript", "intermediate", "Client validation"], ["sk-react", "intermediate", "Multi-page SPA"], ["sk-typescript", "beginner", "Strict props in lab"]], [["sk-nextjs", "beginner", "Built starter route"], ["sk-supabase", "beginner", "Created sample table"]]],
    [24, "Sofia Perez", "sofia.perez@example.edu", "AIDS", 4, "role-ml-intern", "Senior AIDS student working on vision & tabular baselines", [["sk-python", "advanced", "Research lab scripts"], ["sk-numpy", "intermediate", "Matrix benchmarks"], ["sk-pandas", "intermediate", "Dataset prep"], ["sk-ml", "intermediate", "Cross-validated classifiers"]], [["sk-deep-learning", "intermediate", "Fine-tuned small PyTorch net"], ["sk-statistics", "intermediate", "Metrics evaluation"]]],
    [25, "Isaac Baker", "isaac.baker@example.edu", "CSE", 3, "role-backend-node", "Building REST API demo tools in Node.js", [["sk-javascript", "intermediate", "CLI quiz tool"], ["sk-nodejs", "beginner", "HTTP file server"], ["sk-sql", "beginner", "Basic joins"]], [["sk-express", "beginner", "Middleware practice"], ["sk-postgresql", "beginner", "Local setup"]]],
    [26, "Nora Hill", "nora.hill@example.edu", "IT", 2, "role-ui-ux-eng", "2nd-year student exploring UX accessibility", [["sk-ui-design", "beginner", "Wireframe sketches in Figma"], ["sk-html-css", "beginner", "Responsive flexbox page"]], [["sk-tailwind", "beginner", "Utility class trial"], ["sk-accessibility", "beginner", "Read WCAG intro"]]],
    [27, "Leo Campbell", "leo.campbell@example.edu", "CSE", 4, "role-devops-trainee", "Cloud enthusiast experimenting with Docker & AWS", [["sk-linux", "intermediate", "SSH & permissions lab"], ["sk-docker", "intermediate", "Containerized Python API"], ["sk-git", "intermediate", "PR checks"], ["sk-networking", "intermediate", "Subnetting & DNS"]], [["sk-ci-cd", "beginner", "Basic YAML workflow"], ["sk-cloud-aws", "beginner", "IAM sandbox notes"], ["sk-kubernetes", "beginner", "Mini local cluster"]]],
    [28, "Ruby Mitchell", "ruby.mitchell@example.edu", "AIDS", 3, "role-ai-app-eng", "Exploring RAG citations and schema-checked APIs", [["sk-python", "intermediate", "PDF text extraction script"], ["sk-fastapi", "beginner", "Draft endpoint"], ["sk-sql", "beginner", "Stored document metadata"]], [["sk-llm-apps", "beginner", "Built prompt prototype"], ["sk-rest-api", "beginner", "Read OpenAPI basics"]]],
    [29, "Jack Roberts", "jack.roberts@example.edu", "IT", 3, "role-qa-automation", "Interested in test plans and browser automation", [["sk-javascript", "beginner", "DOM manipulation labs"], ["sk-git", "beginner", "Submitted group PRs"]], [["sk-unit-testing", "beginner", "Read Vitest docs"], ["sk-e2e-testing", "beginner", "Explored Playwright trace viewer"]]],
    [30, "Grace Phillips", "grace.phillips@example.edu", "CSE", 4, "role-product-eng-intern", "Balanced generalist preparing for placement prototypes", [["sk-dsa", "intermediate", "Algorithm lab record"], ["sk-html-css", "intermediate", "Portal layout"], ["sk-javascript", "intermediate", "Form logic"], ["sk-react", "beginner", "Dashboard cards"], ["sk-sql", "intermediate", "Inventory DB schema"], ["sk-git", "intermediate", "Team repo maintainer"]], [["sk-rest-api", "beginner", "Tested fetch calls"], ["sk-ui-design", "beginner", "Basic wireframes"]]],
  ] as Array<
    [
      number,
      string,
      string,
      string,
      number,
      string,
      string,
      Array<[string, SkillLevel, string]>,
      Array<[string, SkillLevel, string]>,
    ]
  >).map(([idx, name, email, branch, year, targetRoleId, headline, demonstrated, selfReported]) => ({
    idx,
    name,
    email,
    branch,
    year,
    targetRoleId,
    headline,
    bio: `Demo profile #${idx} used for cohort gap analysis and testing.`,
    courses: [
      {
        code: `${branch}${year}01`,
        title: "Core Engineering Foundations",
        grade: idx % 3 === 0 ? "A" : idx % 3 === 1 ? "A-" : "B+",
        term: `Sem ${year * 2 - 1}`,
      },
      {
        code: `${branch}${year}04`,
        title: "Applied Computing Lab",
        grade: "A",
        term: `Sem ${year * 2 - 1}`,
      },
    ],
    projects: [
      {
        title: `Demo Mini-Project #${idx}`,
        desc: headline,
        stack: demonstrated.slice(0, 3).map(([sk]) => sk.replace("sk-", "")),
      },
    ],
    demonstrated,
    selfReported,
  })),
];

export const SEED_STUDENTS: AppUser[] = STUDENT_SPECS.map((s) => ({
  id: `stu-${String(s.idx).padStart(3, "0")}`,
  email: s.email,
  fullName: s.name,
  role: "student",
  department:
    s.branch === "IT"
      ? "Information Technology"
      : s.branch === "CSE"
        ? "Computer Science & Engineering"
        : s.branch === "ECE"
          ? "Electronics & Communication"
          : "AI & Data Science",
  registerNo: `DEMO-2026-${String(s.idx).padStart(3, "0")}`,
  isSynthetic: true,
  createdAt: `2026-12-${String(10 + (s.idx % 18)).padStart(2, "0")}T10:00:00.000Z`,
}));

export const SEED_STUDENT_PROFILES: StudentProfile[] = STUDENT_SPECS.map((s) => ({
  userId: `stu-${String(s.idx).padStart(3, "0")}`,
  headline: s.headline,
  branch: s.branch,
  yearOfStudy: s.year,
  targetRoleId: s.targetRoleId,
  bio: s.bio,
  courses: s.courses.map((c, i) => ({
    id: `crs-${s.idx}-${i + 1}`,
    code: c.code,
    title: c.title,
    gradeOrStatus: c.grade,
    completedTerm: c.term,
  })),
  projects: s.projects.map((p, i) => ({
    id: `prj-${s.idx}-${i + 1}`,
    title: p.title,
    description: p.desc,
    techStack: p.stack,
  })),
  updatedAt: "2026-12-28T12:00:00.000Z",
}));

export const SEED_SKILL_EVIDENCE: SkillEvidence[] = STUDENT_SPECS.flatMap((s) => {
  const studentId = `stu-${String(s.idx).padStart(3, "0")}`;
  const demoRows: SkillEvidence[] = s.demonstrated.map(([skillId, level, detail], i) => ({
    id: `ev-${s.idx}-d-${i + 1}`,
    studentId,
    skillId,
    status: "demonstrated",
    level,
    evidenceType: "project",
    evidenceTitle: detail,
    evidenceDetail: `Linked project/coursework evidence for demo user ${s.name}.`,
    sourceRef: s.projects[0]?.title ?? "Coursework",
    verifiedByFaculty: s.idx <= 4 && i === 0,
    verifiedBy: s.idx <= 4 && i === 0 ? "fac-001" : null,
    origin: "manual",
    createdAt: "2026-12-27T10:00:00.000Z",
    updatedAt: "2026-12-27T10:00:00.000Z",
  }));

  const selfRows: SkillEvidence[] = s.selfReported.map(([skillId, level, detail], i) => ({
    id: `ev-${s.idx}-s-${i + 1}`,
    studentId,
    skillId,
    status: "self_reported",
    level,
    evidenceType: "manual",
    evidenceTitle: "Self-declared skill",
    evidenceDetail: detail,
    verifiedByFaculty: false,
    verifiedBy: null,
    origin: "manual",
    createdAt: "2026-12-27T10:30:00.000Z",
    updatedAt: "2026-12-27T10:30:00.000Z",
  }));

  return [...demoRows, ...selfRows];
});

export const SEED_PROGRESS: ProgressRecord[] = [
  {
    id: "prg-1-1",
    studentId: "stu-001",
    resourceId: "res-ts-docs",
    skillId: "sk-typescript",
    roleId: "role-fullstack-next",
    status: "in_progress",
    evidenceNote: "Working through Narrowing and Generics handbook chapters.",
    startedAt: "2026-12-28T11:00:00.000Z",
    completedAt: null,
    updatedAt: "2026-12-29T09:00:00.000Z",
  },
  {
    id: "prg-1-2",
    studentId: "stu-001",
    resourceId: "res-pg-docs",
    skillId: "sk-postgresql",
    roleId: "role-fullstack-next",
    status: "completed",
    evidenceNote: "Practiced indexes and foreign-key constraints on local Postgres tables.",
    startedAt: "2026-12-25T10:00:00.000Z",
    completedAt: "2026-12-28T18:00:00.000Z",
    updatedAt: "2026-12-28T18:00:00.000Z",
  },
  {
    id: "prg-2-1",
    studentId: "stu-002",
    resourceId: "res-wcag-docs",
    skillId: "sk-accessibility",
    roleId: "role-frontend-jr",
    status: "in_progress",
    evidenceNote: "Auditing keyboard focus order across form inputs.",
    startedAt: "2026-12-28T14:00:00.000Z",
    completedAt: null,
    updatedAt: "2026-12-29T08:00:00.000Z",
  },
  {
    id: "prg-3-1",
    studentId: "stu-003",
    resourceId: "res-sklearn-docs",
    skillId: "sk-ml",
    roleId: "role-ml-intern",
    status: "in_progress",
    evidenceNote: "Comparing cross-validated baseline MAE against mean predictor.",
    startedAt: "2026-12-27T10:00:00.000Z",
    completedAt: null,
    updatedAt: "2026-12-28T16:00:00.000Z",
  },
];
