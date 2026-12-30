-- =============================================================================
-- SkillPath — Student Skill Gap Analyser and Learning Path Recommender
-- Migration 0001: Core Relational Schema (PostgreSQL / Supabase)
-- Project 19 — Winter School: AI-Assisted Software Development
-- =============================================================================

create extension if not exists "pgcrypto";

-- Enum types
do $$ begin
  create type user_role as enum ('student', 'faculty');
exception when duplicate_object then null; end $$;

do $$ begin
  create type skill_level as enum ('beginner', 'intermediate', 'advanced');
exception when duplicate_object then null; end $$;

do $$ begin
  create type skill_evidence_status as enum ('demonstrated', 'self_reported');
exception when duplicate_object then null; end $$;

do $$ begin
  create type evidence_type as enum ('project', 'course', 'resume', 'manual', 'progress', 'faculty_verified');
exception when duplicate_object then null; end $$;

do $$ begin
  create type evidence_origin as enum ('manual', 'ai_approved', 'faculty');
exception when duplicate_object then null; end $$;

do $$ begin
  create type suggestion_owner_type as enum ('resume', 'job_description');
exception when duplicate_object then null; end $$;

do $$ begin
  create type suggestion_status as enum ('pending', 'approved', 'edited', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type resource_type as enum ('course', 'docs', 'tutorial', 'project', 'practice');
exception when duplicate_object then null; end $$;

do $$ begin
  create type progress_status as enum ('not_started', 'in_progress', 'completed');
exception when duplicate_object then null; end $$;

-- 1. users (linked to auth.users in Supabase Auth)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role user_role not null default 'student',
  department text not null default 'Information Technology',
  register_no text,
  is_synthetic boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. skills taxonomy + prerequisite edges
create table if not exists public.skills (
  id text primary key,
  slug text not null unique,
  name text not null,
  category text not null,
  description text not null default '',
  aliases text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.skill_prerequisites (
  skill_id text not null references public.skills(id) on delete cascade,
  prerequisite_skill_id text not null references public.skills(id) on delete cascade,
  primary key (skill_id, prerequisite_skill_id),
  constraint no_self_prerequisite check (skill_id <> prerequisite_skill_id)
);

-- 3. role_profiles (job descriptions)
create table if not exists public.role_profiles (
  id text primary key,
  slug text not null unique,
  title text not null,
  domain text not null,
  experience_level text not null default 'Entry / Intern',
  description text not null,
  raw_jd_text text not null,
  source_label text not null default 'Synthetic Winter School JD',
  is_synthetic boolean not null default true,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 4. role_requirements (mapped skill levels and weights per role)
create table if not exists public.role_requirements (
  id text primary key,
  role_id text not null references public.role_profiles(id) on delete cascade,
  skill_id text not null references public.skills(id) on delete cascade,
  required_level skill_level not null,
  weight integer not null check (weight between 1 and 5),
  is_mandatory boolean not null default false,
  rationale text not null default '',
  source_snippet text,
  unique (role_id, skill_id)
);

-- 5. student_profiles
create table if not exists public.student_profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  headline text not null default '',
  branch text not null default 'IT',
  year_of_study integer not null default 3 check (year_of_study between 1 and 5),
  target_role_id text references public.role_profiles(id) on delete set null,
  bio text not null default '',
  courses jsonb not null default '[]'::jsonb,
  projects jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 6. resumes (metadata + extracted sanitized text; binary stored in private bucket)
create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.users(id) on delete cascade,
  storage_path text not null,
  original_filename text not null,
  mime_type text not null,
  size_bytes integer not null check (size_bytes > 0 and size_bytes <= 5242880),
  extracted_text text not null default '',
  redaction_summary jsonb not null default '{}'::jsonb,
  uploaded_at timestamptz not null default now()
);

-- 7. skill_evidence (only approved / manually entered / faculty-verified skills count!)
create table if not exists public.skill_evidence (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.users(id) on delete cascade,
  skill_id text not null references public.skills(id) on delete cascade,
  status skill_evidence_status not null,
  level skill_level not null,
  evidence_type evidence_type not null,
  evidence_title text not null,
  evidence_detail text not null default '',
  source_url text,
  source_ref text,
  verified_by_faculty boolean not null default false,
  verified_by uuid references public.users(id) on delete set null,
  origin evidence_origin not null default 'manual',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. skill_suggestions (staging queue — human must approve/edit/reject before counting)
create table if not exists public.skill_suggestions (
  id uuid primary key default gen_random_uuid(),
  owner_type suggestion_owner_type not null,
  student_id uuid references public.users(id) on delete cascade,
  resume_id uuid references public.resumes(id) on delete cascade,
  role_id text references public.role_profiles(id) on delete cascade,
  skill_id text references public.skills(id) on delete set null,
  suggested_skill_name text not null,
  suggested_level skill_level not null default 'beginner',
  suggested_weight integer check (suggested_weight is null or suggested_weight between 1 and 5),
  is_mandatory boolean,
  evidence_snippet text not null default '',
  confidence numeric(3, 2) not null default 0.50 check (confidence >= 0 and confidence <= 1),
  status suggestion_status not null default 'pending',
  ai_label text not null,
  model_name text not null,
  is_ai_generated boolean not null default true,
  snippet_verified boolean not null default false,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.users(id) on delete set null
);

-- 9. learning_resources (curated catalogue only)
create table if not exists public.learning_resources (
  id text primary key,
  title text not null,
  provider text not null,
  url text not null check (url ~* '^https://'),
  resource_type resource_type not null,
  difficulty skill_level not null,
  estimated_hours numeric(5, 1) not null default 4 check (estimated_hours > 0),
  description text not null default '',
  is_project boolean not null default false,
  curated_by text not null default 'Placement & Training Cell',
  created_at timestamptz not null default now()
);

create table if not exists public.learning_resource_skills (
  resource_id text not null references public.learning_resources(id) on delete cascade,
  skill_id text not null references public.skills(id) on delete cascade,
  primary key (resource_id, skill_id)
);

-- 10. gap_reports (point-in-time snapshots for reassessment history — NO employability score)
create table if not exists public.gap_reports (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.users(id) on delete cascade,
  role_id text not null references public.role_profiles(id) on delete cascade,
  role_title text not null,
  items jsonb not null,
  total_gap_score numeric(7, 2) not null,
  max_possible_gap_score numeric(7, 2) not null,
  demonstrated_count integer not null default 0,
  self_reported_count integer not null default 0,
  missing_count integer not null default 0,
  met_count integer not null default 0,
  trigger_reason text not null default 'Manual reassessment',
  created_at timestamptz not null default now()
);

-- 11. progress (student learning progress tied to curated catalogue resources)
create table if not exists public.progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.users(id) on delete cascade,
  resource_id text not null references public.learning_resources(id) on delete cascade,
  skill_id text not null references public.skills(id) on delete cascade,
  role_id text references public.role_profiles(id) on delete set null,
  status progress_status not null default 'not_started',
  evidence_note text not null default '',
  evidence_url text,
  started_at timestamptz,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (student_id, resource_id)
);

-- 12. audit_log (immutable record of approvals, corrections, uploads, reassessments)
create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.users(id) on delete restrict,
  actor_role user_role not null,
  actor_name text not null,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  student_id uuid references public.users(id) on delete set null,
  summary text not null,
  before_state jsonb,
  after_state jsonb,
  created_at timestamptz not null default now()
);

-- Indexes for common access patterns
create index if not exists idx_role_requirements_role on public.role_requirements(role_id);
create index if not exists idx_resumes_student on public.resumes(student_id);
create index if not exists idx_skill_evidence_student on public.skill_evidence(student_id);
create index if not exists idx_skill_evidence_skill on public.skill_evidence(skill_id);
create index if not exists idx_skill_suggestions_student on public.skill_suggestions(student_id, status);
create index if not exists idx_skill_suggestions_role on public.skill_suggestions(role_id, status);
create index if not exists idx_gap_reports_student_created on public.gap_reports(student_id, created_at desc);
create index if not exists idx_progress_student on public.progress(student_id);
create index if not exists idx_audit_log_student on public.audit_log(student_id, created_at desc);
create index if not exists idx_audit_log_created on public.audit_log(created_at desc);
