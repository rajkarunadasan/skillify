import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth, requireApiFaculty } from "@/lib/auth";
import { getStore } from "@/lib/store";
import { roleCreateSchema } from "@/lib/validation";

export async function GET() {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const store = getStore();
  const [roles, requirements, skills] = await Promise.all([
    store.listRoles(),
    store.listRoleRequirements(),
    store.listSkills(),
  ]);

  const skillMap = new Map(skills.map((s) => [s.id, s]));
  const enriched = roles.map((role) => ({
    ...role,
    requirements: requirements
      .filter((r) => r.roleId === role.id)
      .map((r) => ({
        ...r,
        skillName: skillMap.get(r.skillId)?.name ?? r.skillId,
        skillCategory: skillMap.get(r.skillId)?.category ?? "Foundations",
      })),
  }));

  return NextResponse.json({ roles: enriched });
}

export async function POST(req: NextRequest) {
  // Only faculty may add official role descriptions to the shared catalogue.
  const auth = await requireApiFaculty();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const parsed = roleCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid job role description." },
        { status: 400 }
      );
    }

    const store = getStore();
    const created = await store.createRole({
      title: parsed.data.title,
      domain: parsed.data.domain,
      experienceLevel: parsed.data.experienceLevel,
      description: parsed.data.description,
      rawJdText: parsed.data.rawJdText,
      sourceLabel: `Added by ${auth.session.user.fullName}`,
      isSynthetic: true,
      createdBy: auth.session.user.id,
    });

    await store.appendAuditLog({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      actorName: auth.session.user.fullName,
      action: "create_role_profile",
      entityType: "role_profile",
      entityId: created.id,
      studentId: null,
      summary: `Created role profile "${created.title}" (${created.domain}).`,
      beforeState: null,
      afterState: { title: created.title, domain: created.domain },
    });

    return NextResponse.json({ role: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
