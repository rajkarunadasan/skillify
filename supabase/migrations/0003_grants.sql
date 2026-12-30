-- =============================================================================
-- Skillify — Migration 0003: Explicit Role Grants for Supabase Data API
-- Needed when a Supabase project is created with "Grant API access to new
-- tables automatically" unchecked. All access for `authenticated` remains
-- strictly gated by Row-Level Security policies from 0002_rls_and_storage.sql.
-- =============================================================================

grant usage on schema public to anon, authenticated, service_role;

-- Service role (server-side seeding scripts only)
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- Authenticated users (strictly gated by RLS policies on every table)
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_faculty() to authenticated;

-- Keep anonymous users locked out of private student tables; no grants needed on PII tables.
revoke all on public.users, public.student_profiles, public.resumes,
  public.skill_evidence, public.skill_suggestions, public.gap_reports,
  public.progress, public.audit_log from anon;
