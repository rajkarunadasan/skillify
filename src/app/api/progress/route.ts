import { NextRequest, NextResponse } from "next/server";
import { canAccessStudentData, requireApiAuth } from "@/lib/auth";
import { getStore } from "@/lib/store";
import { progressUpdateSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const studentId = req.nextUrl.searchParams.get("studentId") || auth.session.user.id;
  if (!canAccessStudentData(auth.session.user, studentId)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const progress = await getStore().listProgress(studentId);
  return NextResponse.json({ progress });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const parsed = progressUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid progress update." },
        { status: 400 }
      );
    }

    const store = getStore();
    const [resources, skills] = await Promise.all([
      store.listResources(),
      store.listSkills(),
    ]);
    const resource = resources.find((r) => r.id === parsed.data.resourceId);
    if (!resource) {
      return NextResponse.json(
        { error: "Resource must come from the curated catalogue." },
        { status: 400 }
      );
    }
    const skill = skills.find((s) => s.id === parsed.data.skillId);
    if (!skill) {
      return NextResponse.json(
        { error: "Selected skill was not found in the taxonomy." },
        { status: 400 }
      );
    }

    const studentId = auth.session.user.id;
    const now = new Date().toISOString();
    const record = await store.upsertProgress({
      studentId,
      resourceId: resource.id,
      skillId: skill.id,
      roleId: parsed.data.roleId ?? null,
      status: parsed.data.status,
      evidenceNote: parsed.data.evidenceNote,
      evidenceUrl: parsed.data.evidenceUrl || undefined,
      startedAt: parsed.data.status === "not_started" ? null : now,
      completedAt: parsed.data.status === "completed" ? now : null,
    });

    // Optional: when student finishes a resource with an evidence note, create or update demonstrated evidence (deduplicated)
    let createdEvidence = null;
    if (
      parsed.data.status === "completed" &&
      parsed.data.promoteToDemonstrated &&
      parsed.data.evidenceNote.trim().length >= 5
    ) {
      const existingList = await store.listEvidence(studentId);
      const duplicate = existingList.find(
        (ev) =>
          ev.skillId === skill.id &&
          ev.evidenceType === "progress" &&
          ev.sourceRef === resource.id
      );

      if (duplicate) {
        createdEvidence = await store.updateEvidence(duplicate.id, {
          status: "demonstrated",
          level: resource.difficulty,
          evidenceTitle: `Completed: ${resource.title}`,
          evidenceDetail: parsed.data.evidenceNote.trim(),
          sourceUrl: parsed.data.evidenceUrl || resource.url,
        });
      } else {
        createdEvidence = await store.createEvidence({
          studentId,
          skillId: skill.id,
          status: "demonstrated",
          level: resource.difficulty,
          evidenceType: "progress",
          evidenceTitle: `Completed: ${resource.title}`,
          evidenceDetail: parsed.data.evidenceNote.trim(),
          sourceUrl: parsed.data.evidenceUrl || resource.url,
          sourceRef: resource.id,
          verifiedByFaculty: false,
          verifiedBy: null,
          origin: "manual",
        });
      }
    }

    await store.appendAuditLog({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      actorName: auth.session.user.fullName,
      action: "update_progress",
      entityType: "progress",
      entityId: record.id,
      studentId,
      summary: `Marked "${resource.title}" as ${record.status}${createdEvidence ? " and logged demonstrated evidence" : ""}.`,
      beforeState: null,
      afterState: {
        resourceId: resource.id,
        status: record.status,
        promotedToEvidence: Boolean(createdEvidence),
      },
    });

    return NextResponse.json({ progress: record, evidence: createdEvidence });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
