import { NextResponse } from "next/server";
import { requireApiFaculty } from "@/lib/auth";
import { calculateGapReport } from "@/lib/scoring";
import { getStore } from "@/lib/store";

export async function GET() {
  const auth = await requireApiFaculty();
  if (!auth.ok) return auth.response;

  const store = getStore();
  const [students, profiles, roles, requirements, skills, evidence, auditLog] =
    await Promise.all([
      store.listStudents(),
      store.listAllStudentProfiles(),
      store.listRoles(),
      store.listRoleRequirements(),
      store.listSkills(),
      store.listEvidence(),
      store.listAuditLog({ limit: 50 }),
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
          id: `fac-live-${student.id}`,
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
      evidenceCount: stuEvidence.length,
    };
  });

  const topCohortGaps = Array.from(gapCounts.values())
    .sort((a, b) => b.studentsWithGap - a.studentsWithGap)
    .slice(0, 10);

  return NextResponse.json({
    cohort,
    topCohortGaps,
    auditLog,
    totalStudents: students.length,
    totalRoles: roles.length,
  });
}
