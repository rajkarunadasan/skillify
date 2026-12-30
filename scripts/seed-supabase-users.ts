/**
 * Seeds the 2 synthetic faculty accounts and 30 synthetic student profiles
 * into a live Supabase project (Auth + public.users + student_profiles + skill_evidence + progress).
 *
 * Requires SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY in .env.local.
 * NEVER run this from browser code!
 */
import { createClient } from "@supabase/supabase-js";
import {
  SEED_FACULTY,
  SEED_PROGRESS,
  SEED_SKILL_EVIDENCE,
  SEED_STUDENT_PROFILES,
  SEED_STUDENTS,
} from "../src/lib/seed/students";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Copy .env.example to .env.local and fill them in first."
    );
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const passwordFaculty = process.env.SEED_FACULTY_PASSWORD || "DemoFaculty!2026";
  const passwordStudent = process.env.SEED_STUDENT_PASSWORD || "DemoStudent!2026";

  const idMap = new Map<string, string>(); // seedId -> auth UUID

  for (const user of [...SEED_FACULTY, ...SEED_STUDENTS]) {
    const pw = user.role === "faculty" ? passwordFaculty : passwordStudent;
    const { data: created, error } = await supabase.auth.admin.createUser({
      email: user.email,
      password: pw,
      email_confirm: true,
      user_metadata: { full_name: user.fullName, role: user.role },
    });

    let authId = created.user?.id;
    if (error) {
      const { data: existingList } = await supabase.auth.admin.listUsers();
      const found = existingList?.users.find(
        (u) => u.email?.toLowerCase() === user.email.toLowerCase()
      );
      if (!found) {
        console.error(`Failed to create/find ${user.email}:`, error.message);
        continue;
      }
      authId = found.id;
    }

    if (!authId) continue;
    idMap.set(user.id, authId);

    const { error: userErr } = await supabase.from("users").upsert({
      id: authId,
      email: user.email,
      full_name: user.fullName,
      role: user.role,
      department: user.department,
      register_no: user.registerNo,
      is_synthetic: true,
    });
    if (userErr) console.error(`users upsert error for ${user.email}:`, userErr.message);
  }

  for (const prof of SEED_STUDENT_PROFILES) {
    const authId = idMap.get(prof.userId);
    if (!authId) continue;
    await supabase.from("student_profiles").upsert({
      user_id: authId,
      headline: prof.headline,
      branch: prof.branch,
      year_of_study: prof.yearOfStudy,
      target_role_id: prof.targetRoleId,
      bio: prof.bio,
      courses: prof.courses,
      projects: prof.projects,
    });
  }

  for (const ev of SEED_SKILL_EVIDENCE) {
    const authId = idMap.get(ev.studentId);
    if (!authId) continue;
    await supabase.from("skill_evidence").insert({
      student_id: authId,
      skill_id: ev.skillId,
      status: ev.status,
      level: ev.level,
      evidence_type: ev.evidenceType,
      evidence_title: ev.evidenceTitle,
      evidence_detail: ev.evidenceDetail,
      source_ref: ev.sourceRef ?? null,
      verified_by_faculty: ev.verifiedByFaculty,
      verified_by: ev.verifiedBy ? (idMap.get(ev.verifiedBy) ?? null) : null,
      origin: ev.origin,
    });
  }

  for (const prg of SEED_PROGRESS) {
    const authId = idMap.get(prg.studentId);
    if (!authId) continue;
    await supabase.from("progress").upsert(
      {
        student_id: authId,
        resource_id: prg.resourceId,
        skill_id: prg.skillId,
        role_id: prg.roleId,
        status: prg.status,
        evidence_note: prg.evidenceNote,
        started_at: prg.startedAt,
        completed_at: prg.completedAt,
      },
      { onConflict: "student_id,resource_id" }
    );
  }

  console.log(`Seeded ${idMap.size} synthetic users into Supabase.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
