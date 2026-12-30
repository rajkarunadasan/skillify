import { NextRequest, NextResponse } from "next/server";
import { requireApiFaculty } from "@/lib/auth";
import { getStore } from "@/lib/store";
import { resourceCreateSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  const auth = await requireApiFaculty();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const parsed = resourceCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid resource input." },
        { status: 400 }
      );
    }

    const store = getStore();
    const validSkillIds = new Set((await store.listSkills()).map((s) => s.id));
    const unknownSkill = parsed.data.skillIds.find((sid) => !validSkillIds.has(sid));
    if (unknownSkill) {
      return NextResponse.json(
        { error: `Unknown skill ID: "${unknownSkill}".` },
        { status: 400 }
      );
    }
    const created = await store.createResource({
      ...parsed.data,
      curatedBy: auth.session.user.fullName,
    });

    await store.appendAuditLog({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      actorName: auth.session.user.fullName,
      action: "add_curated_resource",
      entityType: "learning_resource",
      entityId: created.id,
      studentId: null,
      summary: `Added curated resource "${created.title}" (${created.provider}).`,
      beforeState: null,
      afterState: { url: created.url, skillIds: created.skillIds },
    });

    return NextResponse.json({ resource: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
