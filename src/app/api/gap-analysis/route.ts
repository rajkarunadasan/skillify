import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { canAccessStudentData, requireApiAuth } from "@/lib/auth";
import { buildLearningPath, calculateGapReport } from "@/lib/scoring";
import { getStore } from "@/lib/store";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const studentId = req.nextUrl.searchParams.get("studentId") || auth.session.user.id;
  if (!canAccessStudentData(auth.session.user, studentId)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const store = getStore();
  const [profile, roles, skills, evidence, resources, progressRecords, history] =
    await Promise.all([
      store.getStudentProfile(studentId),
      store.listRoles(),
      store.listSkills(),
      store.listEvidence(studentId),
      store.listResources(),
      store.listProgress(studentId),
      store.listGapReports(studentId),
    ]);

  const roleId = req.nextUrl.searchParams.get("roleId") || profile?.targetRoleId || roles[0]?.id;
  const role = roles.find((r) => r.id === roleId);
  if (!role) {
    return NextResponse.json({ error: "Target role not found." }, { status: 404 });
  }
  const requirements = await store.listRoleRequirements(role.id);

  const report = calculateGapReport({
    id: "live-preview",
    studentId,
    role,
    requirements,
    skills,
    evidence,
    triggerReason: "Live calculation",
  });

  const learningPath = buildLearningPath({
    gapReport: report,
    skills,
    evidence,
    resources,
    progressRecords,
  });

  return NextResponse.json({ report, learningPath, history });
}

/**
 * Saves a reassessment snapshot in gap_reports so progress deltas are tracked over time.
 */
export async function POST(req: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json().catch(() => ({}));
    const studentId =
      typeof body.studentId === "string" && body.studentId.trim()
        ? body.studentId.trim()
        : auth.session.user.id;

    if (!canAccessStudentData(auth.session.user, studentId)) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const triggerReason =
      typeof body.triggerReason === "string" && body.triggerReason.trim()
        ? body.triggerReason.trim().slice(0, 120)
        : "Manual skill reassessment";

    const store = getStore();
    const [profile, roles, skills, evidence] = await Promise.all([
      store.getStudentProfile(studentId),
      store.listRoles(),
      store.listSkills(),
      store.listEvidence(studentId),
    ]);

    const roleId =
      typeof body.roleId === "string" && body.roleId.trim()
        ? body.roleId.trim()
        : profile?.targetRoleId || roles[0]?.id;
    const role = roles.find((r) => r.id === roleId);
    if (!role) {
      return NextResponse.json({ error: "Please select a target role first." }, { status: 400 });
    }

    const requirements = await store.listRoleRequirements(role.id);
    const computed = calculateGapReport({
      id: `gap-${crypto.randomUUID().slice(0, 10)}`,
      studentId,
      role,
      requirements,
      skills,
      evidence,
      triggerReason,
    });

    const saved = await store.saveGapReport(computed);

    await store.appendAuditLog({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      actorName: auth.session.user.fullName,
      action: "save_gap_reassessment",
      entityType: "gap_report",
      entityId: saved.id,
      studentId,
      summary: `Reassessed against ${role.title}: total weighted gap ${saved.totalGapScore.toFixed(1)} (${saved.demonstratedCount} demonstrated, ${saved.selfReportedCount} self-reported, ${saved.missingCount} missing).`,
      beforeState: null,
      afterState: {
        roleId: role.id,
        totalGapScore: saved.totalGapScore,
        demonstratedCount: saved.demonstratedCount,
        missingCount: saved.missingCount,
      },
    });

    return NextResponse.json({ report: saved }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not save reassessment snapshot." }, { status: 500 });
  }
}
