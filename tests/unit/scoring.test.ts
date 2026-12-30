import { describe, expect, it } from "vitest";
import {
  buildLearningPath,
  calculateEffectiveCredit,
  calculateGapReport,
  getAllPrerequisites,
} from "@/lib/scoring";
import { SEED_RESOURCES } from "@/lib/seed/resources";
import { SEED_ROLE_REQUIREMENTS, SEED_ROLES } from "@/lib/seed/roles";
import { SEED_SKILLS } from "@/lib/seed/skills";
import type { SkillEvidence } from "@/lib/types";

describe("Deterministic gap scoring rules", () => {
  it("counts self-reported skills half, demonstrated full, and missing zero", () => {
    expect(calculateEffectiveCredit("missing", null)).toBe(0);
    expect(calculateEffectiveCredit("self_reported", "beginner")).toBe(0.5);
    expect(calculateEffectiveCredit("self_reported", "intermediate")).toBe(1.0);
    expect(calculateEffectiveCredit("self_reported", "advanced")).toBe(1.5);
    expect(calculateEffectiveCredit("demonstrated", "beginner")).toBe(1.0);
    expect(calculateEffectiveCredit("demonstrated", "intermediate")).toBe(2.0);
    expect(calculateEffectiveCredit("demonstrated", "advanced")).toBe(3.0);
  });

  it("computes gap_score = weight × max(0, required − effectiveCredit)", () => {
    const role = SEED_ROLES.find((r) => r.id === "role-frontend-jr")!;
    const reqs = SEED_ROLE_REQUIREMENTS.filter((r) => r.roleId === role.id);
    const evidence: SkillEvidence[] = [
      {
        id: "e1",
        studentId: "test-stu",
        skillId: "sk-javascript", // required: intermediate (2), weight: 5
        status: "self_reported",
        level: "intermediate", // effective 1.0 -> shortfall 1.0 -> gap 5.0
        evidenceType: "manual",
        evidenceTitle: "Self declared JS",
        evidenceDetail: "",
        verifiedByFaculty: false,
        origin: "manual",
        createdAt: "2026-12-28T00:00:00Z",
        updatedAt: "2026-12-28T00:00:00Z",
      },
      {
        id: "e2",
        studentId: "test-stu",
        skillId: "sk-html-css", // required: intermediate (2), weight: 4
        status: "demonstrated",
        level: "advanced", // effective 3.0 -> shortfall 0 -> gap 0
        evidenceType: "project",
        evidenceTitle: "Portfolio app",
        evidenceDetail: "",
        verifiedByFaculty: false,
        origin: "manual",
        createdAt: "2026-12-28T00:00:00Z",
        updatedAt: "2026-12-28T00:00:00Z",
      },
    ];

    const report = calculateGapReport({
      id: "r-test",
      studentId: "test-stu",
      role,
      requirements: reqs,
      skills: SEED_SKILLS,
      evidence,
      triggerReason: "unit test",
    });

    const js = report.items.find((i) => i.skillId === "sk-javascript")!;
    expect(js.effectiveCredit).toBe(1.0);
    expect(js.shortfall).toBe(1.0);
    expect(js.gapScore).toBe(5.0);
    expect(js.formulaExplanation).toContain("×0.5");

    const html = report.items.find((i) => i.skillId === "sk-html-css")!;
    expect(html.gapScore).toBe(0);
    expect(html.shortfall).toBe(0);

    const react = report.items.find((i) => i.skillId === "sk-react")!; // required 2, wt 5, missing
    expect(react.currentStatus).toBe("missing");
    expect(react.gapScore).toBe(10.0);
  });

  it("prefers demonstrated evidence over self-reported on equal effective credit", () => {
    const role = SEED_ROLES.find((r) => r.id === "role-frontend-jr")!;
    const reqs = SEED_ROLE_REQUIREMENTS.filter((r) => r.roleId === role.id);
    const evidence: SkillEvidence[] = [
      {
        id: "e-self",
        studentId: "test-stu",
        skillId: "sk-git",
        status: "self_reported",
        level: "intermediate", // credit = 1.0
        evidenceType: "manual",
        evidenceTitle: "Self",
        evidenceDetail: "",
        verifiedByFaculty: false,
        origin: "manual",
        createdAt: "2026-12-28T00:00:00Z",
        updatedAt: "2026-12-28T00:00:00Z",
      },
      {
        id: "e-demo",
        studentId: "test-stu",
        skillId: "sk-git",
        status: "demonstrated",
        level: "beginner", // credit = 1.0
        evidenceType: "project",
        evidenceTitle: "GitHub PRs",
        evidenceDetail: "",
        verifiedByFaculty: false,
        origin: "manual",
        createdAt: "2026-12-28T00:00:00Z",
        updatedAt: "2026-12-28T00:00:00Z",
      },
    ];

    const report = calculateGapReport({
      id: "r-tie",
      studentId: "test-stu",
      role,
      requirements: reqs,
      skills: SEED_SKILLS,
      evidence,
      triggerReason: "tie test",
    });

    const git = report.items.find((i) => i.skillId === "sk-git")!;
    expect(git.currentStatus).toBe("demonstrated");
    expect(git.effectiveCredit).toBe(1.0);
  });
});

describe("Prerequisite-first learning path ordering", () => {
  it("places HTML/CSS -> JavaScript -> React/TypeScript -> Next.js in order", () => {
    const role = SEED_ROLES.find((r) => r.id === "role-fullstack-next")!;
    const reqs = SEED_ROLE_REQUIREMENTS.filter((r) => r.roleId === role.id);
    const report = calculateGapReport({
      id: "r-order",
      studentId: "empty-stu",
      role,
      requirements: reqs,
      skills: SEED_SKILLS,
      evidence: [],
      triggerReason: "order test",
    });

    const path = buildLearningPath({
      gapReport: report,
      skills: SEED_SKILLS,
      evidence: [],
      resources: SEED_RESOURCES,
      progressRecords: [],
    });

    const firstIndexOf = (skillId: string) =>
      path.findIndex((item) => item.skillId === skillId);

    expect(firstIndexOf("sk-html-css")).toBeGreaterThanOrEqual(0);
    expect(firstIndexOf("sk-html-css")).toBeLessThan(firstIndexOf("sk-javascript"));
    expect(firstIndexOf("sk-javascript")).toBeLessThan(firstIndexOf("sk-react"));
    expect(firstIndexOf("sk-javascript")).toBeLessThan(firstIndexOf("sk-typescript"));
    expect(firstIndexOf("sk-react")).toBeLessThan(firstIndexOf("sk-nextjs"));
    expect(firstIndexOf("sk-typescript")).toBeLessThan(firstIndexOf("sk-nextjs"));
    expect(firstIndexOf("sk-sql")).toBeLessThan(firstIndexOf("sk-postgresql"));
    expect(firstIndexOf("sk-postgresql")).toBeLessThan(firstIndexOf("sk-supabase"));

    // Exclusively curated catalogue URLs & non-empty reasons
    const validIds = new Set(SEED_RESOURCES.map((r) => r.id));
    for (const item of path) {
      expect(validIds.has(item.resource.id)).toBe(true);
      expect(item.priorityReason.length).toBeGreaterThan(10);
      expect(item.formulaExplanation.length).toBeGreaterThan(5);
    }

    // Deterministic output across repeated runs
    const pathAgain = buildLearningPath({
      gapReport: report,
      skills: SEED_SKILLS,
      evidence: [],
      resources: SEED_RESOURCES,
      progressRecords: [],
    });
    expect(path.map((p) => p.resource.id)).toEqual(pathAgain.map((p) => p.resource.id));
  });

  it("has zero cycles in the seeded skill prerequisite DAG", () => {
    const skillMap = new Map(SEED_SKILLS.map((s) => [s.id, s]));
    for (const skill of SEED_SKILLS) {
      const prereqs = getAllPrerequisites(skill.id, skillMap);
      expect(prereqs.includes(skill.id)).toBe(false);
    }
  });
});

describe("Seed catalogue integrity", () => {
  it("contains 20 job descriptions, valid https resource links, and mapped skills", () => {
    expect(SEED_ROLES.length).toBe(20);
    const skillIds = new Set(SEED_SKILLS.map((s) => s.id));
    for (const req of SEED_ROLE_REQUIREMENTS) {
      expect(skillIds.has(req.skillId)).toBe(true);
      expect(req.weight).toBeGreaterThanOrEqual(1);
      expect(req.weight).toBeLessThanOrEqual(5);
    }
    for (const res of SEED_RESOURCES) {
      expect(res.url.startsWith("https://")).toBe(true);
      expect(res.skillIds.length).toBeGreaterThan(0);
      for (const sid of res.skillIds) {
        expect(skillIds.has(sid)).toBe(true);
      }
    }
  });
});
