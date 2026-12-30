import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { FacultyDashboardView } from "@/components/FacultyDashboardView";
import { getPendingSuggestionCount, requirePageSession } from "@/lib/page-data";
import { calculateGapReport } from "@/lib/scoring";
import { getStore } from "@/lib/store";

export default async function FacultyPage() {
  const session = await requirePageSession();
  // Strict server-side faculty authorization!
  if (session.user.role !== "faculty") {
    redirect("/dashboard");
  }

  const store = getStore();
  const [students, profiles, roles, requirements, skills, evidence, auditLog, pendingCount] =
    await Promise.all([
      store.listStudents(),
      store.listAllStudentProfiles(),
      store.listRoles(),
      store.listRoleRequirements(),
      store.listSkills(),
      store.listEvidence(),
      store.listAuditLog({ limit: 60 }),
      getPendingSuggestionCount(session.user),
    ]);

  const roleMap = new Map(roles.map((r) => [r.id, r]));
  const profileMap = new Map(profiles.map((p) => [p.userId, p]));
  const gapCounts = new Map<string, { skillName: string; studentsWithGap: number }>();

  const cohort = students.map((student) => {
    const profile = profileMap.get(student.id) ?? null;
    const role = (profile?.targetRoleId ? roleMap.get(profile.targetRoleId) : null) ?? roles[0];
    const stuEvidence = evidence.filter((e) => e.studentId === student.id);
    const reqs = role ? requirements.filter((r) => r.roleId === role.id) : [];
    const gap = role
      ? calculateGapReport({
          id: `fac-${student.id}`,
          studentId: student.id,
          role,
          requirements: reqs,
          skills,
          evidence: stuEvidence,
          triggerReason: "Faculty overview",
        })
      : null;

    for (const item of gap?.items ?? []) {
      if (item.gapScore > 0) {
        const entry = gapCounts.get(item.skillId) ?? {
          skillName: item.skillName,
          studentsWithGap: 0,
        };
        entry.studentsWithGap += 1;
        gapCounts.set(item.skillId, entry);
      }
    }

    return {
      student,
      branch: profile?.branch ?? student.department,
      yearOfStudy: profile?.yearOfStudy ?? 0,
      targetRoleTitle: role?.title ?? "Unselected",
      demonstratedCount: gap?.demonstratedCount ?? 0,
      selfReportedCount: gap?.selfReportedCount ?? 0,
      missingCount: gap?.missingCount ?? 0,
      totalGapScore: gap?.totalGapScore ?? 0,
      evidence: stuEvidence,
    };
  });

  const topCohortGaps = Array.from(gapCounts.values())
    .sort((a, b) => b.studentsWithGap - a.studentsWithGap)
    .slice(0, 10);

  return (
    <AppShell session={session} pendingCount={pendingCount}>
      <FacultyDashboardView
        cohort={cohort}
        topCohortGaps={topCohortGaps}
        skills={skills}
        auditLog={auditLog}
      />
    </AppShell>
  );
}
