-- =============================================================================
-- SkillPath — Migration 0002: Row-Level Security (RLS) & Private Storage
-- Enforces:
--   1. Students see and modify ONLY their own records.
--   2. Students CANNOT escalate their own role to faculty.
--   3. Faculty access is verified server-side via public.is_faculty().
--   4. Catalogue tables (skills, roles, learning_resources) are readable by
--      authenticated users and writable only by faculty.
--   5. Audit log is append-only (no update/delete by regular users).
-- =============================================================================

-- Helper: SECURITY DEFINER avoids RLS recursion when checking the caller's role.
create or replace function public.is_faculty()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role = 'faculty'
  );
$$;

-- Trigger: prevent self-signup / profile updates from escalating role to faculty.
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if not public.is_faculty() then
      raise exception 'Only server admins or faculty may change user roles.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_escalation on public.users;
create trigger trg_prevent_role_escalation
  before update on public.users
  for each row execute function public.prevent_role_escalation();

-- Enable RLS on ALL tables
alter table public.users enable row level security;
alter table public.skills enable row level security;
alter table public.skill_prerequisites enable row level security;
alter table public.role_profiles enable row level security;
alter table public.role_requirements enable row level security;
alter table public.student_profiles enable row level security;
alter table public.resumes enable row level security;
alter table public.skill_evidence enable row level security;
alter table public.skill_suggestions enable row level security;
alter table public.learning_resources enable row level security;
alter table public.learning_resource_skills enable row level security;
alter table public.gap_reports enable row level security;
alter table public.progress enable row level security;
alter table public.audit_log enable row level security;

-- users policies
create policy "users_select_own_or_faculty" on public.users
  for select using (id = auth.uid() or public.is_faculty());

create policy "users_insert_self_student_only" on public.users
  for insert with check (id = auth.uid() and role = 'student');

create policy "users_update_own_non_role" on public.users
  for update using (id = auth.uid() or public.is_faculty())
  with check (id = auth.uid() or public.is_faculty());

-- Catalogue tables (read: authenticated, write: faculty only)
create policy "skills_read_auth" on public.skills
  for select using (auth.uid() is not null);
create policy "skills_write_faculty" on public.skills
  for all using (public.is_faculty()) with check (public.is_faculty());

create policy "skill_prereqs_read_auth" on public.skill_prerequisites
  for select using (auth.uid() is not null);
create policy "skill_prereqs_write_faculty" on public.skill_prerequisites
  for all using (public.is_faculty()) with check (public.is_faculty());

create policy "role_profiles_read_auth" on public.role_profiles
  for select using (auth.uid() is not null);
create policy "role_profiles_write_faculty" on public.role_profiles
  for all using (public.is_faculty()) with check (public.is_faculty());

create policy "role_requirements_read_auth" on public.role_requirements
  for select using (auth.uid() is not null);
create policy "role_requirements_write_faculty" on public.role_requirements
  for all using (public.is_faculty()) with check (public.is_faculty());

create policy "learning_resources_read_auth" on public.learning_resources
  for select using (auth.uid() is not null);
create policy "learning_resources_write_faculty" on public.learning_resources
  for all using (public.is_faculty()) with check (public.is_faculty());

create policy "resource_skills_read_auth" on public.learning_resource_skills
  for select using (auth.uid() is not null);
create policy "resource_skills_write_faculty" on public.learning_resource_skills
  for all using (public.is_faculty()) with check (public.is_faculty());

-- student_profiles
create policy "student_profiles_select" on public.student_profiles
  for select using (user_id = auth.uid() or public.is_faculty());
create policy "student_profiles_insert" on public.student_profiles
  for insert with check (user_id = auth.uid());
create policy "student_profiles_update" on public.student_profiles
  for update using (user_id = auth.uid() or public.is_faculty())
  with check (user_id = auth.uid() or public.is_faculty());

-- resumes
create policy "resumes_select" on public.resumes
  for select using (student_id = auth.uid() or public.is_faculty());
create policy "resumes_insert" on public.resumes
  for insert with check (student_id = auth.uid());
create policy "resumes_delete" on public.resumes
  for delete using (student_id = auth.uid() or public.is_faculty());

-- skill_evidence
create policy "skill_evidence_select" on public.skill_evidence
  for select using (student_id = auth.uid() or public.is_faculty());
create policy "skill_evidence_insert" on public.skill_evidence
  for insert with check (
    (student_id = auth.uid() and verified_by_faculty = false)
    or public.is_faculty()
  );
create policy "skill_evidence_update" on public.skill_evidence
  for update using (student_id = auth.uid() or public.is_faculty())
  with check (
    (student_id = auth.uid() and verified_by_faculty = false)
    or public.is_faculty()
  );
create policy "skill_evidence_delete" on public.skill_evidence
  for delete using (student_id = auth.uid() or public.is_faculty());

-- skill_suggestions
create policy "skill_suggestions_select" on public.skill_suggestions
  for select using (
    (owner_type = 'resume' and student_id = auth.uid())
    or public.is_faculty()
  );
create policy "skill_suggestions_insert" on public.skill_suggestions
  for insert with check (
    (owner_type = 'resume' and student_id = auth.uid())
    or public.is_faculty()
  );
create policy "skill_suggestions_update" on public.skill_suggestions
  for update using (
    (owner_type = 'resume' and student_id = auth.uid())
    or public.is_faculty()
  );

-- gap_reports
create policy "gap_reports_select" on public.gap_reports
  for select using (student_id = auth.uid() or public.is_faculty());
create policy "gap_reports_insert" on public.gap_reports
  for insert with check (student_id = auth.uid() or public.is_faculty());

-- progress
create policy "progress_select" on public.progress
  for select using (student_id = auth.uid() or public.is_faculty());
create policy "progress_insert" on public.progress
  for insert with check (student_id = auth.uid());
create policy "progress_update" on public.progress
  for update using (student_id = auth.uid() or public.is_faculty())
  with check (student_id = auth.uid() or public.is_faculty());
create policy "progress_delete" on public.progress
  for delete using (student_id = auth.uid() or public.is_faculty());

-- audit_log (read own student entries or all if faculty; insert authenticated self; NO update/delete)
create policy "audit_log_select" on public.audit_log
  for select using (student_id = auth.uid() or actor_id = auth.uid() or public.is_faculty());
create policy "audit_log_insert" on public.audit_log
  for insert with check (actor_id = auth.uid());

-- Private Storage bucket for resumes (PDF / plain text, max 5MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'resumes',
  'resumes',
  false,
  5242880,
  array['application/pdf', 'text/plain', 'text/markdown']
)
on conflict (id) do nothing;

-- Storage RLS: users upload/read only inside folder matching their auth.uid()
create policy "resumes_bucket_upload_own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "resumes_bucket_read_own_or_faculty" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'resumes'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_faculty()
    )
  );

create policy "resumes_bucket_delete_own_or_faculty" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'resumes'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_faculty()
    )
  );
