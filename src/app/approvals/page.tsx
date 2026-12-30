import { AppShell } from "@/components/AppShell";
import { ApprovalsQueue } from "@/components/ApprovalsQueue";
import { getPendingSuggestionCount, requirePageSession } from "@/lib/page-data";
import { getStore } from "@/lib/store";

export default async function ApprovalsPage() {
  const session = await requirePageSession();
  const store = getStore();
  const [suggestions, skills, roles, pendingCount] = await Promise.all([
    session.user.role === "faculty"
      ? store.listSuggestions({})
      : store.listSuggestions({
          ownerType: "resume",
          studentId: session.user.id,
        }),
    store.listSkills(),
    store.listRoles(),
    getPendingSuggestionCount(session.user),
  ]);

  return (
    <AppShell session={session} pendingCount={pendingCount}>
      <ApprovalsQueue
        suggestions={suggestions}
        skills={skills}
        roles={roles}
        userRole={session.user.role}
      />
    </AppShell>
  );
}
