import { AppShell } from "@/components/AppShell";
import { ProgressTrackerView } from "@/components/ProgressTrackerView";
import {
  getPendingSuggestionCount,
  loadStudentWorkspace,
  requirePageSession,
} from "@/lib/page-data";

export default async function ProgressPage() {
  const session = await requirePageSession();
  const [workspace, pendingCount] = await Promise.all([
    loadStudentWorkspace(session.user.id),
    getPendingSuggestionCount(session.user),
  ]);

  return (
    <AppShell session={session} pendingCount={pendingCount}>
      <ProgressTrackerView
        progressRecords={workspace.progressRecords}
        learningPath={workspace.learningPath}
        resources={workspace.resources}
        skills={workspace.skills}
        reports={workspace.reports}
        liveGapTotal={workspace.liveGapReport?.totalGapScore ?? 0}
        activeRoleId={workspace.activeRole?.id ?? null}
        activeRoleTitle={workspace.activeRole?.title ?? null}
      />
    </AppShell>
  );
}
