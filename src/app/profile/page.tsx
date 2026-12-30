import { AppShell } from "@/components/AppShell";
import { ProfileManager } from "@/components/ProfileManager";
import {
  getPendingSuggestionCount,
  loadStudentWorkspace,
  requirePageSession,
} from "@/lib/page-data";

export default async function ProfilePage() {
  const session = await requirePageSession();
  const [workspace, pendingCount] = await Promise.all([
    loadStudentWorkspace(session.user.id),
    getPendingSuggestionCount(session.user),
  ]);

  return (
    <AppShell session={session} pendingCount={pendingCount}>
      <ProfileManager
        user={session.user}
        initialProfile={workspace.profile}
        resumes={workspace.resumes}
        aiConfigured={session.aiConfigured}
      />
    </AppShell>
  );
}
