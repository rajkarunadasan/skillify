import Link from "next/link";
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
        <div className="bento-card p-12 text-center space-y-4">
          <div className="font-display text-2xl font-bold text-[#111338]">
            No target role selected
          </div>
          <p className="text-base font-medium text-[#4b5270]">
            Select a target job role to build your prerequisite-first learning path.
          </p>
          <Link
            href="/roles"
            className="inline-block rounded-full bg-[#4f2cc9] px-6 py-2.5 text-[15px] font-bold text-white hover:bg-[#3c1ea8]"
          >
            Browse target roles
          </Link>
        </div>
      )}
    </AppShell>
  );
}
