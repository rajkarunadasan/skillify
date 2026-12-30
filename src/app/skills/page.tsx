import { AppShell } from "@/components/AppShell";
import { SkillMapManager } from "@/components/SkillMapManager";
import {
  getPendingSuggestionCount,
  loadStudentWorkspace,
  requirePageSession,
} from "@/lib/page-data";

export default async function SkillsPage() {
  const session = await requirePageSession();
  const [workspace, pendingCount] = await Promise.all([
    loadStudentWorkspace(session.user.id),
    getPendingSuggestionCount(session.user),
  ]);

  return (
    <AppShell session={session} pendingCount={pendingCount}>
      <SkillMapManager
        skills={workspace.skills}
        evidence={workspace.evidence}
        targetRoleSkillIds={workspace.roleRequirements.map((r) => r.skillId)}
        targetRoleTitle={workspace.activeRole?.title ?? null}
      />
    </AppShell>
  );
}
