import { NextRequest, NextResponse } from "next/server";
import { canModifyEvidence, requireApiAuth } from "@/lib/auth";
import { getStore } from "@/lib/store";
import { evidenceUpdateSchema } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const store = getStore();
  const existing = await store.getEvidenceById(id);
  if (!existing) {
    return NextResponse.json({ error: "Skill evidence record not found." }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = evidenceUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    const attemptingVerify =
      parsed.data.verifiedByFaculty !== undefined &&
      parsed.data.verifiedByFaculty !== existing.verifiedByFaculty;

    if (!canModifyEvidence(auth.session.user, existing.studentId, attemptingVerify)) {
      return NextResponse.json(
        {
          error:
            auth.session.user.role === "student" && attemptingVerify
              ? "Only faculty mentors can mark evidence as faculty-verified."
              : "You do not have permission to edit this evidence.",
        },
        { status: 403 }
      );
    }

    const isFaculty = auth.session.user.role === "faculty";
    const updated = await store.updateEvidence(id, {
      ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
      ...(parsed.data.level !== undefined ? { level: parsed.data.level } : {}),
      ...(parsed.data.evidenceType !== undefined ? { evidenceType: parsed.data.evidenceType } : {}),
      ...(parsed.data.evidenceTitle !== undefined ? { evidenceTitle: parsed.data.evidenceTitle } : {}),
      ...(parsed.data.evidenceDetail !== undefined ? { evidenceDetail: parsed.data.evidenceDetail } : {}),
      ...(parsed.data.sourceUrl !== undefined ? { sourceUrl: parsed.data.sourceUrl || undefined } : {}),
      ...(isFaculty && parsed.data.verifiedByFaculty !== undefined
        ? {
            verifiedByFaculty: parsed.data.verifiedByFaculty,
            verifiedBy: parsed.data.verifiedByFaculty ? auth.session.user.id : null,
          }
        : {}),
    });

    if (!updated) {
      return NextResponse.json({ error: "Failed to update evidence." }, { status: 500 });
    }

    await store.appendAuditLog({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      actorName: auth.session.user.fullName,
      action: isFaculty ? "faculty_correct_evidence" : "student_correct_evidence",
      entityType: "skill_evidence",
      entityId: updated.id,
      studentId: updated.studentId,
      summary: `${isFaculty ? "Faculty" : "Student"} updated evidence "${updated.evidenceTitle}" (${updated.status}, ${updated.level})${parsed.data.correctionNote ? ` — Note: ${parsed.data.correctionNote}` : ""}.`,
      beforeState: {
        status: existing.status,
        level: existing.level,
        verifiedByFaculty: existing.verifiedByFaculty,
      },
      afterState: {
        status: updated.status,
        level: updated.level,
        verifiedByFaculty: updated.verifiedByFaculty,
      },
    });

    return NextResponse.json({ evidence: updated });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const store = getStore();
  const existing = await store.getEvidenceById(id);
  if (!existing) {
    return NextResponse.json({ error: "Evidence record not found." }, { status: 404 });
  }
  if (auth.session.user.role !== "faculty" && existing.studentId !== auth.session.user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  await store.deleteEvidence(id);
  await store.appendAuditLog({
    actorId: auth.session.user.id,
    actorRole: auth.session.user.role,
    actorName: auth.session.user.fullName,
    action: "delete_skill_evidence",
    entityType: "skill_evidence",
    entityId: id,
    studentId: existing.studentId,
    summary: `Removed evidence "${existing.evidenceTitle}".`,
    beforeState: { skillId: existing.skillId, status: existing.status, level: existing.level },
    afterState: null,
  });

  return NextResponse.json({ ok: true });
}
