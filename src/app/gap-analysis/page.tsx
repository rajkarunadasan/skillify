import { AppShell } from "@/components/AppShell";
import { GapAnalysisView } from "@/components/GapAnalysisView";
import {
  getPendingSuggestionCount,
  loadStudentWorkspace,
  requirePageSession,
} from "@/lib/page-data";

export default async function GapAnalysisPage({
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
      {workspace.liveGapReport ? (
        <GapAnalysisView
          report={workspace.liveGapReport}
          roles={workspace.roles}
        />
      ) : (
        <div className="rounded-xl bg-white p-8 ring-1 ring-slate-200 text-center text-sm text-slate-600">
          No target role found. Please select a target role first.
        </div>
      )}
    </AppShell>
  );
}
