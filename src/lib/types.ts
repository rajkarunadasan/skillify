export type UserRole = "student" | "faculty";

export type SkillLevel = "beginner" | "intermediate" | "advanced";

export type SkillStatus = "demonstrated" | "self_reported" | "missing";

export type EvidenceType =
  | "project"
  | "course"
  | "resume"
  | "manual"
  | "progress"
  | "faculty_verified";

export type EvidenceOrigin = "manual" | "ai_approved" | "faculty";

export type SuggestionOwnerType = "resume" | "job_description";

export type SuggestionStatus = "pending" | "approved" | "edited" | "rejected";

export type ResourceType = "course" | "docs" | "tutorial" | "project" | "practice";

export type ProgressStatus = "not_started" | "in_progress" | "completed";

export type SkillCategory =
  | "Foundations"
  | "Frontend & Design"
  | "Backend & Data"
  | "AI & Data Science"
  | "Cloud, DevOps & Embedded"
  | "Quality & Security";

export interface AppUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  department: string;
  registerNo: string | null;
  isSynthetic: boolean;
  createdAt: string;
}

export interface StudentCourse {
  id: string;
  code: string;
  title: string;
  gradeOrStatus: string;
  completedTerm: string;
}

export interface StudentProject {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  repoOrDemoUrl?: string;
}

export interface StudentProfile {
  userId: string;
  headline: string;
  branch: string;
  yearOfStudy: number;
  targetRoleId: string | null;
  bio: string;
  courses: StudentCourse[];
  projects: StudentProject[];
  updatedAt: string;
}

export interface ResumeRecord {
  id: string;
  studentId: string;
  storagePath: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  extractedText: string;
  redactionSummary: RedactionSummary;
  uploadedAt: string;
}

export interface RedactionSummary {
  emailsRemoved: number;
  phonesRemoved: number;
  registerNosRemoved: number;
  namesRemoved: number;
  personalUrlsRemoved: number;
  addressesRemoved: number;
  totalRemoved: number;
  notes: string[];
}

export interface Skill {
  id: string;
  slug: string;
  name: string;
  category: SkillCategory;
  description: string;
  aliases: string[];
  prerequisiteSkillIds: string[];
}

export interface RoleProfile {
  id: string;
  slug: string;
  title: string;
  domain: string;
  experienceLevel: string;
  description: string;
  rawJdText: string;
  sourceLabel: string;
  isSynthetic: boolean;
  createdBy: string | null;
  createdAt: string;
}

export interface RoleRequirement {
  id: string;
  roleId: string;
  skillId: string;
  requiredLevel: SkillLevel;
  weight: number; // 1 to 5
  isMandatory: boolean;
  rationale: string;
  sourceSnippet?: string;
}

export interface SkillEvidence {
  id: string;
  studentId: string;
  skillId: string;
  status: "demonstrated" | "self_reported";
  level: SkillLevel;
  evidenceType: EvidenceType;
  evidenceTitle: string;
  evidenceDetail: string;
  sourceUrl?: string;
  sourceRef?: string;
  verifiedByFaculty: boolean;
  verifiedBy?: string | null;
  origin: EvidenceOrigin;
  createdAt: string;
  updatedAt: string;
}

export interface SkillSuggestion {
  id: string;
  ownerType: SuggestionOwnerType;
  studentId: string | null;
  resumeId: string | null;
  roleId: string | null;
  skillId: string | null;
  suggestedSkillName: string;
  suggestedLevel: SkillLevel;
  suggestedWeight: number | null;
  isMandatory: boolean | null;
  evidenceSnippet: string;
  confidence: number; // 0 to 1
  status: SuggestionStatus;
  aiLabel: string; // e.g., "AI-suggested (Gemini)" or "Non-AI keyword helper"
  modelName: string;
  isAiGenerated: boolean;
  snippetVerified: boolean;
  createdAt: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
}

export interface LearningResource {
  id: string;
  title: string;
  provider: string;
  url: string;
  resourceType: ResourceType;
  difficulty: SkillLevel;
  estimatedHours: number;
  description: string;
  skillIds: string[];
  isProject: boolean;
  curatedBy: string;
}

export interface ProgressRecord {
  id: string;
  studentId: string;
  resourceId: string;
  skillId: string;
  roleId: string | null;
  status: ProgressStatus;
  evidenceNote: string;
  evidenceUrl?: string;
  startedAt: string | null;
  completedAt: string | null;
  updatedAt: string;
}

export interface GapItem {
  skillId: string;
  skillName: string;
  skillSlug: string;
  category: SkillCategory;
  requiredLevel: SkillLevel;
  requiredValue: number;
  weight: number;
  isMandatory: boolean;
  currentStatus: SkillStatus;
  currentLevel: SkillLevel | null;
  effectiveCredit: number; // demonstrated=1x level, self_reported=0.5x level, missing=0
  shortfall: number; // max(0, requiredValue - effectiveCredit)
  gapScore: number; // weight * shortfall
  evidenceCount: number;
  demonstratedCount: number;
  selfReportedCount: number;
  unmetPrerequisiteIds: string[];
  unmetPrerequisiteNames: string[];
  unlocksSkillNames: string[];
  formulaExplanation: string;
  rationale: string;
}

export interface GapReport {
  id: string;
  studentId: string;
  roleId: string;
  roleTitle: string;
  items: GapItem[];
  totalGapScore: number;
  maxPossibleGapScore: number;
  demonstratedCount: number;
  selfReportedCount: number;
  missingCount: number;
  metCount: number;
  triggerReason: string;
  createdAt: string;
}

export interface RecommendedPathItem {
  order: number;
  resource: LearningResource;
  skillId: string;
  skillName: string;
  skillCategory: SkillCategory;
  gapScore: number;
  shortfall: number;
  weight: number;
  requiredLevel: SkillLevel;
  currentStatus: SkillStatus;
  currentLevel: SkillLevel | null;
  isMandatory: boolean;
  isPrerequisiteFor: string[];
  waitingOnPrerequisites: string[];
  priorityReason: string;
  formulaExplanation: string;
  progressStatus: ProgressStatus;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorRole: UserRole;
  actorName: string;
  action: string;
  entityType: string;
  entityId: string;
  studentId: string | null;
  summary: string;
  beforeState: Record<string, unknown> | null;
  afterState: Record<string, unknown> | null;
  createdAt: string;
}

export interface SessionInfo {
  user: AppUser;
  mode: "supabase" | "demo";
  aiConfigured: boolean;
}

export interface DemoDatabase {
  users: (AppUser & { passwordHash: string })[];
  studentProfiles: StudentProfile[];
  resumes: ResumeRecord[];
  skills: Skill[];
  roleProfiles: RoleProfile[];
  roleRequirements: RoleRequirement[];
  skillEvidence: SkillEvidence[];
  skillSuggestions: SkillSuggestion[];
  gapReports: GapReport[];
  learningResources: LearningResource[];
  progress: ProgressRecord[];
  auditLog: AuditLogEntry[];
}
