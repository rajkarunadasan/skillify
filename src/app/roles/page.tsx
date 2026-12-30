import { AppShell } from "@/components/AppShell";
import { RoleSelector } from "@/components/RoleSelector";
import { getPendingSuggestionCount, requirePageSession } from "@/lib/page-data";
import { getStore } from "@/lib/store";

export default async function RolesPage() {
  const session = await requirePageSession();
  const store = getStore();
  const [roles, requirements, skills, profile, pendingCount] = await Promise.all([
    store.listRoles(),
    store.listRoleRequirements(),
    store.listSkills(),
    store.getStudentProfile(session.user.id),
    getPendingSuggestionCount(session.user),
  ]);

  const skillMap = new Map(skills.map((s) => [s.id, s]));
  const enriched = roles.map((r) => ({
    ...r,
    requirements: requirements
      .filter((req) => req.roleId === r.id)
      .map((req) => ({
        ...req,
        skillName: skillMap.get(req.skillId)?.name ?? req.skillId,
        skillCategory: skillMap.get(req.skillId)?.category ?? "Foundations",
      })),
  }));

  return (
    <AppShell session={session} pendingCount={pendingCount}>
      <RoleSelector
        roles={enriched}
        skills={skills}
        activeRoleId={profile?.targetRoleId ?? null}
        userRole={session.user.role}
      />
    </AppShell>
  );
}
