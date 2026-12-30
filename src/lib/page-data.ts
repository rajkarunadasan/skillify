import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import { buildLearningPath, calculateGapReport } from "@/lib/scoring";
import { getStore } from "@/lib/store";

export async function requirePageSession() {
  const session = await getServerSession();
  if (!session) redirect("/login");
  return session;
}

export async function getPendingSuggestionCount(sessionUser: { id: string; role: "student" | "faculty" }) {
  const store = getStore();
  if (sessionUser.role === "faculty") {
    const all = await store.listSuggestions({ status: "pending" });
    return all.length;
  }
  const own = await store.listSuggestions({
    ownerType: "resume",
    studentId: sessionUser.id,
    status: "pending",
  });
  return own.length;
}

export async function loadStudentWorkspace(studentId: string, roleOverrideId?: string) {
  const store = getStore();
  const [profile, skills, roles, evidence, resources, progressRecords, reports, resumes] =
    await Promise.all([
      store.getStudentProfile(studentId),
      store.listSkills(),
      store.listRoles(),
      store.listEvidence(studentId),
      store.listResources(),
      store.listProgress(studentId),
      store.listGapReports(studentId),
      store.listResumes(studentId),
    ]);

  const effectiveRoleId = roleOverrideId || profile?.targetRoleId || roles[0]?.id || null;
  const activeRole = effectiveRoleId
    ? roles.find((r) => r.id === effectiveRoleId) ?? roles[0] ?? null
    : null;
  const roleRequirements = activeRole
    ? await store.listRoleRequirements(activeRole.id)
    : [];

  const liveGapReport = activeRole
    ? calculateGapReport({
        id: "live-preview",
        studentId,
        role: activeRole,
        requirements: roleRequirements,
        skills,
        evidence,
        triggerReason: "Live calculation",
      })
    : null;

  const learningPath = liveGapReport
    ? buildLearningPath({
        gapReport: liveGapReport,
        skills,
        evidence,
        resources,
        progressRecords,
      })
    : [];

  return {
    profile,
    skills,
    roles,
    activeRole,
    roleRequirements,
    evidence,
    resources,
    progressRecords,
    reports,
    resumes,
    liveGapReport,
    learningPath,
  };
}
