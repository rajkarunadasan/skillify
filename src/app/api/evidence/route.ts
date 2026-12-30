import { NextRequest, NextResponse } from "next/server";
import { canAccessStudentData, canModifyEvidence, requireApiAuth } from "@/lib/auth";
import { getStore } from "@/lib/store";
import { evidenceCreateSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const studentId = req.nextUrl.searchParams.get("studentId") || auth.session.user.id;
  if (!canAccessStudentData(auth.session.user, studentId)) {
    return NextResponse.json(
      { error: "Students may only view their own skill evidence." },
      { status: 403 }
    );
  }

  const evidence = await getStore().listEvidence(studentId);
  return NextResponse.json({ evidence });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const parsed = evidenceCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid skill evidence." },
        { status: 400 }
      );
    }

    const ownerId = parsed.data.studentId || auth.session.user.id;
    const settingVerified = Boolean(parsed.data.verifiedByFaculty);
    if (!canModifyEvidence(auth.session.user, ownerId, settingVerified)) {
      return NextResponse.json(
        { error: "Not permitted to create this skill evidence record." },
        { status: 403 }
      );
    }

    const store = getStore();
    const skills = await store.listSkills();
    const skill = skills.find((s) => s.id === parsed.data.skillId);
    if (!skill) {
      return NextResponse.json({ error: "Selected skill was not found." }, { status: 400 });
    }

    // Rule: "demonstrated" requires linked evidence title; manual self-reported counts half.
    const verified = auth.session.user.role === "faculty" && settingVerified;
    const created = await store.createEvidence({
      studentId: ownerId,
      skillId: skill.id,
      status: parsed.data.status,
      level: parsed.data.level,
      evidenceType: verified ? "faculty_verified" : parsed.data.evidenceType,
      evidenceTitle: parsed.data.evidenceTitle,
      evidenceDetail: parsed.data.evidenceDetail,
      sourceUrl: parsed.data.sourceUrl || undefined,
      sourceRef: parsed.data.sourceRef || undefined,
      verifiedByFaculty: verified,
      verifiedBy: verified ? auth.session.user.id : null,
      origin: auth.session.user.role === "faculty" ? "faculty" : "manual",
    });

    await store.appendAuditLog({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      actorName: auth.session.user.fullName,
      action: "add_skill_evidence",
      entityType: "skill_evidence",
      entityId: created.id,
      studentId: ownerId,
      summary: `Added ${skill.name} (${created.status}, ${created.level}): ${created.evidenceTitle}`,
      beforeState: null,
      afterState: {
        skillId: created.skillId,
        status: created.status,
        level: created.level,
        verifiedByFaculty: created.verifiedByFaculty,
      },
    });

    return NextResponse.json({ evidence: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
