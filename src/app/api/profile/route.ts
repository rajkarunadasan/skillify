import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { canAccessStudentData, requireApiAuth } from "@/lib/auth";
import { getStore } from "@/lib/store";
import { profileUpdateSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const requestedId = req.nextUrl.searchParams.get("studentId") || auth.session.user.id;
  if (!canAccessStudentData(auth.session.user, requestedId)) {
    return NextResponse.json(
      { error: "Students may only view their own profile." },
      { status: 403 }
    );
  }

  const store = getStore();
  const [user, profile] = await Promise.all([
    store.getUserById(requestedId),
    store.getStudentProfile(requestedId),
  ]);
  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }
  return NextResponse.json({ user, profile });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const targetStudentId =
      typeof body.studentId === "string" && body.studentId.trim()
        ? body.studentId.trim()
        : auth.session.user.id;

    if (!canAccessStudentData(auth.session.user, targetStudentId)) {
      return NextResponse.json(
        { error: "You cannot modify another student's profile." },
        { status: 403 }
      );
    }

    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile update." },
        { status: 400 }
      );
    }

    const store = getStore();
    const before = await store.getStudentProfile(targetStudentId);

    if (parsed.data.targetRoleId) {
      const role = await store.getRoleById(parsed.data.targetRoleId);
      if (!role) {
        return NextResponse.json(
          { error: "Selected target role does not exist." },
          { status: 400 }
        );
      }
    }

    const courses = parsed.data.courses?.map((c) => ({
      ...c,
      id: c.id || `crs-${crypto.randomUUID().slice(0, 8)}`,
    }));

    const projects = parsed.data.projects?.map((p) => ({
      ...p,
      id: p.id || `prj-${crypto.randomUUID().slice(0, 8)}`,
      repoOrDemoUrl: p.repoOrDemoUrl || undefined,
    }));

    const updated = await store.upsertStudentProfile(targetStudentId, {
      ...(parsed.data.headline !== undefined ? { headline: parsed.data.headline } : {}),
      ...(parsed.data.branch !== undefined ? { branch: parsed.data.branch } : {}),
      ...(parsed.data.yearOfStudy !== undefined ? { yearOfStudy: parsed.data.yearOfStudy } : {}),
      ...(parsed.data.targetRoleId !== undefined ? { targetRoleId: parsed.data.targetRoleId } : {}),
      ...(parsed.data.bio !== undefined ? { bio: parsed.data.bio } : {}),
      ...(courses !== undefined ? { courses } : {}),
      ...(projects !== undefined ? { projects } : {}),
    });

    await store.appendAuditLog({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      actorName: auth.session.user.fullName,
      action:
        parsed.data.targetRoleId !== undefined && parsed.data.targetRoleId !== before?.targetRoleId
          ? "update_target_role"
          : "update_profile",
      entityType: "student_profile",
      entityId: targetStudentId,
      studentId: targetStudentId,
      summary: `Updated student profile${parsed.data.targetRoleId ? ` (target role: ${parsed.data.targetRoleId})` : ""}.`,
      beforeState: before ? { targetRoleId: before.targetRoleId, courses: before.courses.length, projects: before.projects.length } : null,
      afterState: { targetRoleId: updated.targetRoleId, courses: updated.courses.length, projects: updated.projects.length },
    });

    return NextResponse.json({ profile: updated });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
