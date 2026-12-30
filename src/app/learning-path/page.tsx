import { AppShell } from "@/components/AppShell";
import { LearningPathView } from "@/components/LearningPathView";
import {
  getPendingSuggestionCount,
  loadStudentWorkspace,
  requirePageSession,
} from "@/lib/page-data";

export default async function LearningPathPage({
  searchParams,
}: {
  searchParams: Promise<{ roleId?: string }>;
}) {
  const session = await requirePageSession();
  const sp = await searchParams;
  const [workspace, pendingCount] = await Promise.all([
    loadStudentWorkspace(session.user.id, sp.roleId),
    getPendingSuggestionCount(session.user),
  ]);

  return (
    <AppShell session={session} pendingCount={pendingCount}>
      {workspace.activeRole ? (
        <LearningPathView
          items={workspace.learningPath}
          roleTitle={workspace.activeRole.title}
          roleId={workspace.activeRole.id}
        />
      ) : (
        <div className="rounded-xl bg-white p-8 ring-1 ring-slate-200 text-center text-sm text-slate-600">
          Select a target role to generate your learning path.
        </div>
      )}
    </AppShell>
  );
}
