import { round2 } from "@/lib/utils";
import type {
  GapItem,
  GapReport,
  LearningResource,
  ProgressRecord,
  RecommendedPathItem,
  RoleProfile,
  RoleRequirement,
  Skill,
  SkillEvidence,
  SkillLevel,
  SkillStatus,
} from "@/lib/types";

export const LEVEL_VALUE: Record<SkillLevel, number> = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
};

export const LEVEL_FROM_VALUE: Record<number, SkillLevel> = {
  1: "beginner",
  2: "intermediate",
  3: "advanced",
};

/**
 * Rule: Self-reported skills count HALF (0.5 × level value).
 * Demonstrated skills (linked evidence) count FULL (1.0 × level value).
 * Missing skills count 0.
 */
export function calculateEffectiveCredit(
  status: SkillStatus,
  level: SkillLevel | null
): number {
  if (status === "missing" || !level) return 0;
  const base = LEVEL_VALUE[level];
  return status === "self_reported" ? round2(base * 0.5) : base;
}

export interface BestSkillState {
  status: SkillStatus;
  level: SkillLevel | null;
  effectiveCredit: number;
  evidenceCount: number;
  demonstratedCount: number;
  selfReportedCount: number;
  verifiedByFaculty: boolean;
}

export function resolveBestSkillState(
  evidenceRows: SkillEvidence[]
): BestSkillState {
  if (evidenceRows.length === 0) {
    return {
      status: "missing",
      level: null,
      effectiveCredit: 0,
      evidenceCount: 0,
      demonstratedCount: 0,
      selfReportedCount: 0,
      verifiedByFaculty: false,
    };
  }

  let demonstratedCount = 0;
  let selfReportedCount = 0;
  let verifiedByFaculty = false;

  let bestRow: SkillEvidence = evidenceRows[0];
  let bestCredit = calculateEffectiveCredit(bestRow.status, bestRow.level);

  for (const row of evidenceRows) {
    if (row.status === "demonstrated") demonstratedCount += 1;
    else selfReportedCount += 1;
    if (row.verifiedByFaculty) verifiedByFaculty = true;

    const credit = calculateEffectiveCredit(row.status, row.level);
    const rowBeatsBest =
      credit > bestCredit ||
      (credit === bestCredit &&
        row.status === "demonstrated" &&
        bestRow.status !== "demonstrated") ||
      (credit === bestCredit &&
        row.status === bestRow.status &&
        row.verifiedByFaculty &&
        !bestRow.verifiedByFaculty);

    if (rowBeatsBest) {
      bestRow = row;
      bestCredit = credit;
    }
  }

  return {
    status: bestRow.status,
    level: bestRow.level,
    effectiveCredit: bestCredit,
    evidenceCount: evidenceRows.length,
    demonstratedCount,
    selfReportedCount,
    verifiedByFaculty,
  };
}

/**
 * Collects all transitive prerequisites of a skill safely (cycle-guarded).
 */
export function getAllPrerequisites(
  skillId: string,
  skillMap: Map<string, Skill>,
  visited = new Set<string>()
): string[] {
  const skill = skillMap.get(skillId);
  if (!skill) return [];
  const result: string[] = [];
  for (const prereqId of skill.prerequisiteSkillIds) {
    if (visited.has(prereqId)) continue;
    visited.add(prereqId);
    result.push(...getAllPrerequisites(prereqId, skillMap, visited));
    result.push(prereqId);
  }
  return Array.from(new Set(result));
}

export function buildFormulaExplanation(
  weight: number,
  requiredLevel: SkillLevel,
  status: SkillStatus,
  currentLevel: SkillLevel | null,
  effectiveCredit: number,
  shortfall: number,
  gapScore: number
): string {
  const reqVal = LEVEL_VALUE[requiredLevel];
  if (status === "missing" || !currentLevel) {
    return `weight ${weight} × (${reqVal} [${requiredLevel}] − 0 [missing]) = ${gapScore.toFixed(1)}`;
  }
  const baseVal = LEVEL_VALUE[currentLevel];
  if (status === "self_reported") {
    return shortfall === 0
      ? `weight ${weight} × max(0, ${reqVal} [${requiredLevel}] − ${effectiveCredit.toFixed(1)} [${currentLevel} self-reported × 0.5]) = 0.0`
      : `weight ${weight} × (${reqVal} [${requiredLevel}] − ${effectiveCredit.toFixed(1)} [${currentLevel} ${baseVal}×0.5 self-reported]) = ${gapScore.toFixed(1)}`;
  }
  return shortfall === 0
    ? `weight ${weight} × max(0, ${reqVal} [${requiredLevel}] − ${effectiveCredit.toFixed(1)} [${currentLevel} demonstrated]) = 0.0 (Met)`
    : `weight ${weight} × (${reqVal} [${requiredLevel}] − ${effectiveCredit.toFixed(1)} [${currentLevel} demonstrated]) = ${gapScore.toFixed(1)}`;
}

/**
 * Deterministic gap calculation — plain code only, NEVER an LLM.
 * Does NOT compute an employability score or hiring verdict.
 */
export function calculateGapReport(params: {
  id: string;
  studentId: string;
  role: RoleProfile;
  requirements: RoleRequirement[];
  skills: Skill[];
  evidence: SkillEvidence[];
  triggerReason: string;
  createdAt?: string;
}): GapReport {
  const { id, studentId, role, requirements, skills, evidence, triggerReason } =
    params;

  const skillMap = new Map(skills.map((s) => [s.id, s]));
  const evidenceBySkill = new Map<string, SkillEvidence[]>();
  for (const ev of evidence) {
    if (ev.studentId !== studentId) continue;
    const list = evidenceBySkill.get(ev.skillId) ?? [];
    list.push(ev);
    evidenceBySkill.set(ev.skillId, list);
  }

  const reqBySkill = new Map(requirements.map((r) => [r.skillId, r]));

  // Preliminary shortfall lookup for every role skill
  const shortfallBySkill = new Map<string, number>();
  const stateBySkill = new Map<string, BestSkillState>();

  for (const skill of skills) {
    const state = resolveBestSkillState(evidenceBySkill.get(skill.id) ?? []);
    stateBySkill.set(skill.id, state);
  }

  for (const req of requirements) {
    const reqVal = LEVEL_VALUE[req.requiredLevel];
    const state = stateBySkill.get(req.skillId) ?? resolveBestSkillState([]);
    shortfallBySkill.set(req.skillId, round2(Math.max(0, reqVal - state.effectiveCredit)));
  }

  // Reverse unlocks map within this role
  const unlocksMap = new Map<string, string[]>();
  for (const req of requirements) {
    const allPrereqs = getAllPrerequisites(req.skillId, skillMap);
    const reqSkill = skillMap.get(req.skillId);
    if (!reqSkill) continue;
    for (const pid of allPrereqs) {
      if (reqBySkill.has(pid) && (shortfallBySkill.get(req.skillId) ?? 0) > 0) {
        const list = unlocksMap.get(pid) ?? [];
        if (!list.includes(reqSkill.name)) list.push(reqSkill.name);
        unlocksMap.set(pid, list);
      }
    }
  }

  let totalGapScore = 0;
  let maxPossibleGapScore = 0;
  let demonstratedCount = 0;
  let selfReportedCount = 0;
  let missingCount = 0;
  let metCount = 0;

  const items: GapItem[] = requirements.map((req) => {
    const skill = skillMap.get(req.skillId);
    const state = stateBySkill.get(req.skillId) ?? resolveBestSkillState([]);
    const reqVal = LEVEL_VALUE[req.requiredLevel];
    const shortfall = round2(Math.max(0, reqVal - state.effectiveCredit));
    const gapScore = round2(req.weight * shortfall);

    totalGapScore = round2(totalGapScore + gapScore);
    maxPossibleGapScore = round2(maxPossibleGapScore + req.weight * reqVal);

    if (state.status === "demonstrated") demonstratedCount += 1;
    else if (state.status === "self_reported") selfReportedCount += 1;
    else missingCount += 1;
    if (shortfall === 0) metCount += 1;

    // A prerequisite is "unmet" if it's in the role with shortfall > 0, OR
    // outside the role with effectiveCredit < 1 (missing / self-reported beginner).
    const unmetPrerequisiteIds = (skill?.prerequisiteSkillIds ?? []).filter((pid) => {
      if (reqBySkill.has(pid)) {
        return (shortfallBySkill.get(pid) ?? 0) > 0;
      }
      const pState = stateBySkill.get(pid);
      return !pState || pState.effectiveCredit < 1;
    });

    const unmetPrerequisiteNames = unmetPrerequisiteIds
      .map((pid) => skillMap.get(pid)?.name ?? pid)
      .sort();

    return {
      skillId: req.skillId,
      skillName: skill?.name ?? req.skillId,
      skillSlug: skill?.slug ?? req.skillId,
      category: skill?.category ?? "Foundations",
      requiredLevel: req.requiredLevel,
      requiredValue: reqVal,
      weight: req.weight,
      isMandatory: req.isMandatory,
      currentStatus: state.status,
      currentLevel: state.level,
      effectiveCredit: state.effectiveCredit,
      shortfall,
      gapScore,
      evidenceCount: state.evidenceCount,
      demonstratedCount: state.demonstratedCount,
      selfReportedCount: state.selfReportedCount,
      unmetPrerequisiteIds,
      unmetPrerequisiteNames,
      unlocksSkillNames: (unlocksMap.get(req.skillId) ?? []).sort(),
      formulaExplanation: buildFormulaExplanation(
        req.weight,
        req.requiredLevel,
        state.status,
        state.level,
        state.effectiveCredit,
        shortfall,
        gapScore
      ),
      rationale: req.rationale,
    };
  });

  // Sort deterministically: largest gap first, mandatory first, ready-now before blocked
  items.sort((a, b) => {
    if (b.gapScore !== a.gapScore) return b.gapScore - a.gapScore;
    if (Number(b.isMandatory) !== Number(a.isMandatory)) {
      return Number(b.isMandatory) - Number(a.isMandatory);
    }
    if (a.unmetPrerequisiteIds.length !== b.unmetPrerequisiteIds.length) {
      return a.unmetPrerequisiteIds.length - b.unmetPrerequisiteIds.length;
    }
    return a.skillName.localeCompare(b.skillName);
  });

  return {
    id,
    studentId,
    roleId: role.id,
    roleTitle: role.title,
    items,
    totalGapScore,
    maxPossibleGapScore,
    demonstratedCount,
    selfReportedCount,
    missingCount,
    metCount,
    triggerReason,
    createdAt: params.createdAt ?? new Date().toISOString(),
  };
}

/**
 * Deterministic prerequisite-first learning path recommender.
 * Recommends ONLY from the provided curated catalogue (`resources`).
 */
export function buildLearningPath(params: {
  gapReport: GapReport;
  skills: Skill[];
  evidence: SkillEvidence[];
  resources: LearningResource[];
  progressRecords: ProgressRecord[];
}): RecommendedPathItem[] {
  const { gapReport, skills, evidence, resources, progressRecords } = params;
  const skillMap = new Map(skills.map((s) => [s.id, s]));
  const gapBySkill = new Map(gapReport.items.map((item) => [item.skillId, item]));
  const progressByResource = new Map(
    progressRecords
      .filter((p) => p.studentId === gapReport.studentId)
      .map((p) => [p.resourceId, p])
  );

  // Build effective credit lookup for non-role prerequisite checks
  const evidenceBySkill = new Map<string, SkillEvidence[]>();
  for (const ev of evidence) {
    if (ev.studentId !== gapReport.studentId) continue;
    const list = evidenceBySkill.get(ev.skillId) ?? [];
    list.push(ev);
    evidenceBySkill.set(ev.skillId, list);
  }

  // Collect all target skills needing work:
  // 1) Role skills with gapScore > 0
  // 2) Missing/weak transitive prerequisites of those skills (effectiveCredit < 1)
  interface TargetSkillNode {
    skillId: string;
    skill: Skill;
    gapScore: number;
    shortfall: number;
    weight: number;
    requiredLevel: SkillLevel;
    currentStatus: SkillStatus;
    currentLevel: SkillLevel | null;
    isMandatory: boolean;
    formulaExplanation: string;
    inferredPrereqFor: Set<string>;
  }

  const targets = new Map<string, TargetSkillNode>();

  for (const item of gapReport.items) {
    if (item.gapScore <= 0) continue;
    const skill = skillMap.get(item.skillId);
    if (!skill) continue;
    targets.set(skill.id, {
      skillId: skill.id,
      skill,
      gapScore: item.gapScore,
      shortfall: item.shortfall,
      weight: item.weight,
      requiredLevel: item.requiredLevel,
      currentStatus: item.currentStatus,
      currentLevel: item.currentLevel,
      isMandatory: item.isMandatory,
      formulaExplanation: item.formulaExplanation,
      inferredPrereqFor: new Set(),
    });
  }

  // Pull in unmet transitive prerequisites not already listed in role
  const queue = Array.from(targets.keys());
  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const currentNode = targets.get(currentId);
    if (!currentNode) continue;

    for (const prereqId of currentNode.skill.prerequisiteSkillIds) {
      const prereqSkill = skillMap.get(prereqId);
      if (!prereqSkill) continue;

      if (targets.has(prereqId)) {
        targets.get(prereqId)!.inferredPrereqFor.add(currentNode.skill.name);
        continue;
      }

      const roleGap = gapBySkill.get(prereqId);
      if (roleGap && roleGap.gapScore <= 0) {
        // Already fully met inside the role
        continue;
      }

      const state = resolveBestSkillState(evidenceBySkill.get(prereqId) ?? []);
      if (state.effectiveCredit >= 1) {
        // Demonstrated at least beginner or self-reported intermediate+; no need to force
        continue;
      }

      targets.set(prereqId, {
        skillId: prereqId,
        skill: prereqSkill,
        gapScore: 0,
        shortfall: round2(1 - state.effectiveCredit),
        weight: 0,
        requiredLevel: "beginner",
        currentStatus: state.status,
        currentLevel: state.level,
        isMandatory: currentNode.isMandatory,
        formulaExplanation: `Prerequisite added before ${currentNode.skill.name} (current credit ${state.effectiveCredit.toFixed(1)} < 1.0 beginner demonstrated)`,
        inferredPrereqFor: new Set([currentNode.skill.name]),
      });
      queue.push(prereqId);
    }
  }

  // Compute transitive downstream impact score for tie-breaking (plain deterministic math)
  const downstreamImpact = new Map<string, number>();
  for (const node of targets.values()) {
    downstreamImpact.set(node.skillId, node.gapScore);
  }
  for (const node of targets.values()) {
    const allPrereqs = getAllPrerequisites(node.skillId, skillMap);
    for (const pid of allPrereqs) {
      if (targets.has(pid)) {
        downstreamImpact.set(
          pid,
          round2((downstreamImpact.get(pid) ?? 0) + node.gapScore)
        );
        targets.get(pid)!.inferredPrereqFor.add(node.skill.name);
      }
    }
  }

  // Topological sort (Kahn's algorithm) with deterministic priority queue
  const inDegree = new Map<string, number>();
  const dependents = new Map<string, string[]>();

  for (const node of targets.values()) {
    inDegree.set(node.skillId, 0);
    dependents.set(node.skillId, []);
  }

  for (const node of targets.values()) {
    for (const prereqId of node.skill.prerequisiteSkillIds) {
      if (targets.has(prereqId)) {
        inDegree.set(node.skillId, (inDegree.get(node.skillId) ?? 0) + 1);
        dependents.get(prereqId)!.push(node.skillId);
      }
    }
  }

  const compareNodes = (aId: string, bId: string): number => {
    const a = targets.get(aId)!;
    const b = targets.get(bId)!;
    const impA = downstreamImpact.get(aId) ?? 0;
    const impB = downstreamImpact.get(bId) ?? 0;
    if (impB !== impA) return impB - impA;
    if (b.gapScore !== a.gapScore) return b.gapScore - a.gapScore;
    if (Number(b.isMandatory) !== Number(a.isMandatory)) {
      return Number(b.isMandatory) - Number(a.isMandatory);
    }
    return a.skill.name.localeCompare(b.skill.name);
  };

  const available = Array.from(targets.keys()).filter(
    (id) => (inDegree.get(id) ?? 0) === 0
  );
  const orderedSkillIds: string[] = [];

  while (available.length > 0) {
    available.sort(compareNodes);
    const nextId = available.shift()!;
    orderedSkillIds.push(nextId);

    for (const depId of dependents.get(nextId) ?? []) {
      const nextDeg = (inDegree.get(depId) ?? 0) - 1;
      inDegree.set(depId, nextDeg);
      if (nextDeg === 0) available.push(depId);
    }
  }

  // Fallback if unexpected cycle in custom seed
  if (orderedSkillIds.length < targets.size) {
    const remaining = Array.from(targets.keys())
      .filter((id) => !orderedSkillIds.includes(id))
      .sort(compareNodes);
    orderedSkillIds.push(...remaining);
  }

  // Map ordered skills to curated resources (never invent resources, avoid duplicates)
  const usedResourceIds = new Set<string>();
  const path: RecommendedPathItem[] = [];

  const desiredDifficulty = (node: TargetSkillNode): number => {
    if (node.currentStatus === "missing") return 1;
    if (node.requiredLevel === "advanced" && node.currentStatus === "demonstrated") {
      return 3;
    }
    return LEVEL_VALUE[node.requiredLevel] >= 2 ? 2 : 1;
  };

  for (const skillId of orderedSkillIds) {
    const node = targets.get(skillId)!;
    const candidates = resources
      .filter((r) => r.skillIds.includes(skillId))
      .sort((a, b) => {
        // Prefer primary single-skill docs/courses before multi-skill capstone projects
        const aExact = a.skillIds.length === 1 ? 0 : 1;
        const bExact = b.skillIds.length === 1 ? 0 : 1;
        if (aExact !== bExact) return aExact - bExact;
        const diffA = Math.abs(LEVEL_VALUE[a.difficulty] - desiredDifficulty(node));
        const diffB = Math.abs(LEVEL_VALUE[b.difficulty] - desiredDifficulty(node));
        if (diffA !== diffB) return diffA - diffB;
        if (a.isProject !== b.isProject) return Number(a.isProject) - Number(b.isProject);
        if (a.skillIds.length !== b.skillIds.length) {
          return a.skillIds.length - b.skillIds.length;
        }
        if (a.estimatedHours !== b.estimatedHours) return a.estimatedHours - b.estimatedHours;
        return a.title.localeCompare(b.title);
      });

    if (candidates.length === 0) continue;

    // Pick 1 primary learning resource + optionally 1 hands-on project when shortfall >= 1.5
    const selected: LearningResource[] = [];
    const primary = candidates.find((c) => !usedResourceIds.has(c.id));
    if (primary) {
      selected.push(primary);
      usedResourceIds.add(primary.id);
    }

    if (node.shortfall >= 1.5 || node.currentStatus === "self_reported") {
      // Only pull an extra project if it won't starve a later single-target skill with no other resource
      const project = candidates.find(
        (c) =>
          c.isProject &&
          !usedResourceIds.has(c.id) &&
          c.skillIds.every(
            (otherId) =>
              otherId === skillId ||
              resources.some((r) => r.id !== c.id && r.skillIds.includes(otherId))
          )
      );
      if (project) {
        selected.push(project);
        usedResourceIds.add(project.id);
      }
    }

    // Fallback: if every matching resource was already claimed by an earlier prerequisite,
    // still surface the best dedicated resource so the student never sees a gapped skill silently skipped.
    if (selected.length === 0) {
      selected.push(candidates[0]);
    }

    const waitingOn = node.skill.prerequisiteSkillIds
      .filter((pid) => targets.has(pid))
      .map((pid) => skillMap.get(pid)?.name ?? pid);
    const unlocks = Array.from(node.inferredPrereqFor).sort();

    for (const resource of selected) {
      const reasons: string[] = [];
      if (unlocks.length > 0 && node.gapScore === 0) {
        reasons.push(
          `Placed first because it is an unmet foundational prerequisite for ${unlocks.join(", ")}.`
        );
      } else if (unlocks.length > 0) {
        reasons.push(
          `Gap score ${node.gapScore.toFixed(1)} (${node.isMandatory ? "mandatory" : "recommended"}) and prerequisite for ${unlocks.join(", ")} — prioritized earlier.`
        );
      } else {
        reasons.push(
          `Addresses ${node.skill.name} gap score ${node.gapScore.toFixed(1)} (${node.isMandatory ? "mandatory" : "recommended"} for ${gapReport.roleTitle}).`
        );
      }

      if (node.currentStatus === "self_reported") {
        reasons.push(
          "Self-reported skills count half; completing this with linked evidence upgrades it to demonstrated."
        );
      } else if (node.currentStatus === "missing") {
        reasons.push("Currently missing from your approved skill profile.");
      }

      if (waitingOn.length > 0) {
        reasons.push(`Recommended after: ${waitingOn.join(", ")}.`);
      }

      if (resource.isProject) {
        reasons.push("Hands-on project resource selected to build demonstrable evidence.");
      }

      const prg = progressByResource.get(resource.id);
      path.push({
        order: path.length + 1,
        resource,
        skillId: node.skillId,
        skillName: node.skill.name,
        skillCategory: node.skill.category,
        gapScore: node.gapScore,
        shortfall: node.shortfall,
        weight: node.weight,
        requiredLevel: node.requiredLevel,
        currentStatus: node.currentStatus,
        currentLevel: node.currentLevel,
        isMandatory: node.isMandatory,
        isPrerequisiteFor: unlocks,
        waitingOnPrerequisites: waitingOn,
        priorityReason: reasons.join(" "),
        formulaExplanation: node.formulaExplanation,
        progressStatus: prg?.status ?? "not_started",
      });
    }
  }

  return path;
}
