import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { calculateGapReport } from "@/lib/scoring";
import { SEED_RESOURCES } from "@/lib/seed/resources";
import { SEED_ROLE_REQUIREMENTS, SEED_ROLES } from "@/lib/seed/roles";
import { SEED_SKILLS } from "@/lib/seed/skills";
import {
  SEED_FACULTY,
  SEED_PROGRESS,
  SEED_SKILL_EVIDENCE,
  SEED_STUDENT_PROFILES,
  SEED_STUDENTS,
} from "@/lib/seed/students";
import type {
  AppUser,
  AuditLogEntry,
  DemoDatabase,
  GapReport,
  LearningResource,
  ProgressRecord,
  ResumeRecord,
  RoleProfile,
  RoleRequirement,
  Skill,
  SkillEvidence,
  SkillSuggestion,
  StudentProfile,
  UserRole,
} from "@/lib/types";
import { isSupabaseConfigured } from "@/lib/utils";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const DEMO_STUDENT_EMAIL = "student.demo@example.edu";
export const DEMO_STUDENT_PASSWORD = "DemoStudent!2026";
export const DEMO_FACULTY_EMAIL = "faculty.demo@example.edu";
export const DEMO_FACULTY_PASSWORD = "DemoFaculty!2026";

const DEMO_SEED_VERSION = 2;

function getDataDir(): string {
  // Vercel serverless filesystem is read-only outside /tmp.
  if (process.env.VERCEL === "1" || process.env.VERCEL === "true") {
    return path.join(os.tmpdir(), "skillify-demo-data");
  }
  return path.join(process.cwd(), ".data");
}

function getStorePath(): string {
  return path.join(getDataDir(), "demo-store.json");
}

function getUploadsDir(): string {
  return path.join(getDataDir(), "uploads");
}

function stripPassword(user: AppUser & { passwordHash: string }): AppUser {
  const { passwordHash: _ignored, ...safe } = user;
  void _ignored;
  return safe;
}

function buildInitialDemoDatabase(): DemoDatabase {
  const studentPass = hashPassword(DEMO_STUDENT_PASSWORD);
  const facultyPass = hashPassword(DEMO_FACULTY_PASSWORD);

  const users = [
    ...SEED_FACULTY.map((u) => ({ ...u, passwordHash: facultyPass })),
    ...SEED_STUDENTS.map((u) => ({ ...u, passwordHash: studentPass })),
  ];

  // Generate an initial baseline gap report for demo student #1 so history starts meaningful
  const stu1Profile = SEED_STUDENT_PROFILES.find((p) => p.userId === "stu-001")!;
  const targetRole = SEED_ROLES.find((r) => r.id === stu1Profile.targetRoleId)!;
  const reqs = SEED_ROLE_REQUIREMENTS.filter((r) => r.roleId === targetRole.id);
  const initialReport = calculateGapReport({
    id: "gap-init-stu-001",
    studentId: "stu-001",
    role: targetRole,
    requirements: reqs,
    skills: SEED_SKILLS,
    evidence: SEED_SKILL_EVIDENCE,
    triggerReason: "Initial profile baseline",
    createdAt: "2026-12-27T12:00:00.000Z",
  });

  // Also seed baseline reports for students 2..5 for faculty dashboard demo charts
  const extraReports: GapReport[] = SEED_STUDENT_PROFILES.slice(1, 5).map((p) => {
    const role = SEED_ROLES.find((r) => r.id === p.targetRoleId) ?? SEED_ROLES[0];
    return calculateGapReport({
      id: `gap-init-${p.userId}`,
      studentId: p.userId,
      role,
      requirements: SEED_ROLE_REQUIREMENTS.filter((r) => r.roleId === role.id),
      skills: SEED_SKILLS,
      evidence: SEED_SKILL_EVIDENCE,
      triggerReason: "Initial profile baseline",
      createdAt: "2026-12-27T12:00:00.000Z",
    });
  });

  const initialAudit: AuditLogEntry[] = [
    {
      id: "aud-init-1",
      actorId: "fac-001",
      actorRole: "faculty",
      actorName: SEED_FACULTY[0].fullName,
      action: "verify_evidence",
      entityType: "skill_evidence",
      entityId: "ev-1-d-1",
      studentId: "stu-001",
      summary: "Verified Notice Board Web App evidence for HTML & CSS (Intermediate).",
      beforeState: { verifiedByFaculty: false },
      afterState: { verifiedByFaculty: true },
      createdAt: "2026-12-27T15:00:00.000Z",
    },
  ];

  return {
    users,
    studentProfiles: structuredClone(SEED_STUDENT_PROFILES),
    resumes: [],
    skills: structuredClone(SEED_SKILLS),
    roleProfiles: structuredClone(SEED_ROLES),
    roleRequirements: structuredClone(SEED_ROLE_REQUIREMENTS),
    skillEvidence: structuredClone(SEED_SKILL_EVIDENCE),
    skillSuggestions: [],
    gapReports: [initialReport, ...extraReports],
    learningResources: structuredClone(SEED_RESOURCES),
    progress: structuredClone(SEED_PROGRESS),
    auditLog: initialAudit,
  };
}

function readDemoDb(): DemoDatabase {
  const storePath = getStorePath();
  const versionPath = path.join(getDataDir(), ".seed-version");
  const currentVersion = fs.existsSync(versionPath)
    ? Number(fs.readFileSync(versionPath, "utf8").trim())
    : 0;

  if (!fs.existsSync(storePath) || currentVersion !== DEMO_SEED_VERSION) {
    fs.mkdirSync(getDataDir(), { recursive: true });
    const initial = buildInitialDemoDatabase();
    fs.writeFileSync(storePath, JSON.stringify(initial, null, 2), "utf8");
    fs.writeFileSync(versionPath, String(DEMO_SEED_VERSION), "utf8");
    return initial;
  }
  const raw = fs.readFileSync(storePath, "utf8");
  return JSON.parse(raw) as DemoDatabase;
}

function writeDemoDb(db: DemoDatabase): void {
  fs.mkdirSync(getDataDir(), { recursive: true });
  const target = getStorePath();
  const tmp = `${target}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmp, target);
}

export interface DataStore {
  getUserById(id: string): Promise<AppUser | null>;
  authenticateDemoUser(email: string, password: string): Promise<AppUser | null>;
  createDemoStudentUser(params: {
    email: string;
    password: string;
    fullName: string;
    branch: string;
    yearOfStudy: number;
    registerNo?: string;
  }): Promise<AppUser>;
  listStudents(): Promise<AppUser[]>;
  getStudentProfile(userId: string): Promise<StudentProfile | null>;
  listAllStudentProfiles(): Promise<StudentProfile[]>;
  upsertStudentProfile(
    userId: string,
    patch: Partial<Omit<StudentProfile, "userId" | "updatedAt">>
  ): Promise<StudentProfile>;
  listSkills(): Promise<Skill[]>;
  listRoles(): Promise<RoleProfile[]>;
  getRoleById(roleId: string): Promise<RoleProfile | null>;
  createRole(role: Omit<RoleProfile, "id" | "slug" | "createdAt">): Promise<RoleProfile>;
  listRoleRequirements(roleId?: string): Promise<RoleRequirement[]>;
  upsertRoleRequirement(req: Omit<RoleRequirement, "id">): Promise<RoleRequirement>;
  listResources(): Promise<LearningResource[]>;
  createResource(res: Omit<LearningResource, "id">): Promise<LearningResource>;
  listResumes(studentId: string): Promise<ResumeRecord[]>;
  saveResume(params: {
    studentId: string;
    originalFilename: string;
    mimeType: string;
    buffer: Uint8Array;
    extractedText: string;
    redactionSummary: ResumeRecord["redactionSummary"];
  }): Promise<ResumeRecord>;
  getResumeById(id: string): Promise<ResumeRecord | null>;
  deleteResume(id: string): Promise<void>;
  listEvidence(studentId?: string): Promise<SkillEvidence[]>;
  getEvidenceById(id: string): Promise<SkillEvidence | null>;
  createEvidence(
    item: Omit<SkillEvidence, "id" | "createdAt" | "updatedAt">
  ): Promise<SkillEvidence>;
  updateEvidence(
    id: string,
    patch: Partial<Omit<SkillEvidence, "id" | "studentId" | "createdAt">>
  ): Promise<SkillEvidence | null>;
  deleteEvidence(id: string): Promise<boolean>;
  listSuggestions(filter: {
    ownerType?: "resume" | "job_description";
    studentId?: string;
    roleId?: string;
    status?: SkillSuggestion["status"];
  }): Promise<SkillSuggestion[]>;
  getSuggestionById(id: string): Promise<SkillSuggestion | null>;
  createSuggestions(
    items: Array<Omit<SkillSuggestion, "id" | "createdAt" | "reviewedAt" | "reviewedBy">>
  ): Promise<SkillSuggestion[]>;
  updateSuggestion(
    id: string,
    patch: Partial<Pick<SkillSuggestion, "status" | "reviewedAt" | "reviewedBy" | "skillId" | "suggestedLevel" | "suggestedWeight" | "isMandatory">>
  ): Promise<SkillSuggestion | null>;
  listGapReports(studentId: string): Promise<GapReport[]>;
  saveGapReport(report: GapReport): Promise<GapReport>;
  listProgress(studentId?: string): Promise<ProgressRecord[]>;
  upsertProgress(
    item: Omit<ProgressRecord, "id" | "updatedAt">
  ): Promise<ProgressRecord>;
  listAuditLog(filter?: { studentId?: string; limit?: number }): Promise<AuditLogEntry[]>;
  appendAuditLog(
    entry: Omit<AuditLogEntry, "id" | "createdAt">
  ): Promise<AuditLogEntry>;
}

class LocalDemoStore implements DataStore {
  async getUserById(id: string) {
    const db = readDemoDb();
    const found = db.users.find((u) => u.id === id);
    return found ? stripPassword(found) : null;
  }

  async authenticateDemoUser(email: string, password: string) {
    const db = readDemoDb();
    const normalized = email.trim().toLowerCase();
    const found = db.users.find((u) => u.email.toLowerCase() === normalized);
    if (!found) return null;
    if (!verifyPassword(password, found.passwordHash)) return null;
    return stripPassword(found);
  }

  async createDemoStudentUser(params: {
    email: string;
    password: string;
    fullName: string;
    branch: string;
    yearOfStudy: number;
    registerNo?: string;
  }) {
    const db = readDemoDb();
    const normalized = params.email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normalized)) {
      throw new Error("An account with this email already exists.");
    }
    const id = `stu-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    const role: UserRole = "student"; // Never allow self-signup as faculty!
    const newUser = {
      id,
      email: normalized,
      fullName: params.fullName.trim(),
      role,
      department: params.branch,
      registerNo: params.registerNo?.trim() || null,
      isSynthetic: true,
      createdAt: now,
      passwordHash: hashPassword(params.password),
    };
    db.users.push(newUser);
    db.studentProfiles.push({
      userId: id,
      headline: "",
      branch: params.branch,
      yearOfStudy: params.yearOfStudy,
      targetRoleId: null,
      bio: "",
      courses: [],
      projects: [],
      updatedAt: now,
    });
    writeDemoDb(db);
    return stripPassword(newUser);
  }

  async listStudents() {
    return readDemoDb()
      .users.filter((u) => u.role === "student")
      .map(stripPassword)
      .sort((a, b) => a.fullName.localeCompare(b.fullName));
  }

  async getStudentProfile(userId: string) {
    return readDemoDb().studentProfiles.find((p) => p.userId === userId) ?? null;
  }

  async listAllStudentProfiles() {
    return readDemoDb().studentProfiles;
  }

  async upsertStudentProfile(
    userId: string,
    patch: Partial<Omit<StudentProfile, "userId" | "updatedAt">>
  ) {
    const db = readDemoDb();
    const now = new Date().toISOString();
    const idx = db.studentProfiles.findIndex((p) => p.userId === userId);
    if (idx === -1) {
      const created: StudentProfile = {
        userId,
        headline: patch.headline ?? "",
        branch: patch.branch ?? "IT",
        yearOfStudy: patch.yearOfStudy ?? 3,
        targetRoleId: patch.targetRoleId ?? null,
        bio: patch.bio ?? "",
        courses: patch.courses ?? [],
        projects: patch.projects ?? [],
        updatedAt: now,
      };
      db.studentProfiles.push(created);
      writeDemoDb(db);
      return created;
    }
    const updated: StudentProfile = {
      ...db.studentProfiles[idx],
      ...patch,
      userId,
      updatedAt: now,
    };
    db.studentProfiles[idx] = updated;
    writeDemoDb(db);
    return updated;
  }

  async listSkills() {
    return readDemoDb().skills;
  }

  async listRoles() {
    return readDemoDb().roleProfiles;
  }

  async getRoleById(roleId: string) {
    return readDemoDb().roleProfiles.find((r) => r.id === roleId) ?? null;
  }

  async createRole(role: Omit<RoleProfile, "id" | "slug" | "createdAt">) {
    const db = readDemoDb();
    const slugBase = role.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const suffix = crypto.randomUUID().slice(0, 6);
    const created: RoleProfile = {
      ...role,
      id: `role-${slugBase.slice(0, 24)}-${suffix}`,
      slug: `${slugBase}-${suffix}`,
      createdAt: new Date().toISOString(),
    };
    db.roleProfiles.unshift(created);
    writeDemoDb(db);
    return created;
  }

  async listRoleRequirements(roleId?: string) {
    const list = readDemoDb().roleRequirements;
    return roleId ? list.filter((r) => r.roleId === roleId) : list;
  }

  async upsertRoleRequirement(req: Omit<RoleRequirement, "id">) {
    const db = readDemoDb();
    const idx = db.roleRequirements.findIndex(
      (r) => r.roleId === req.roleId && r.skillId === req.skillId
    );
    if (idx >= 0) {
      const updated = { ...db.roleRequirements[idx], ...req };
      db.roleRequirements[idx] = updated;
      writeDemoDb(db);
      return updated;
    }
    const created: RoleRequirement = {
      ...req,
      id: `req-${crypto.randomUUID().slice(0, 10)}`,
    };
    db.roleRequirements.push(created);
    writeDemoDb(db);
    return created;
  }

  async listResources() {
    return readDemoDb().learningResources;
  }

  async createResource(res: Omit<LearningResource, "id">) {
    const db = readDemoDb();
    const created: LearningResource = {
      ...res,
      id: `res-${crypto.randomUUID().slice(0, 8)}`,
    };
    db.learningResources.unshift(created);
    writeDemoDb(db);
    return created;
  }

  async listResumes(studentId: string) {
    return readDemoDb()
      .resumes.filter((r) => r.studentId === studentId)
      .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
  }

  async saveResume(params: {
    studentId: string;
    originalFilename: string;
    mimeType: string;
    buffer: Uint8Array;
    extractedText: string;
    redactionSummary: ResumeRecord["redactionSummary"];
  }) {
    const id = `rsm-${crypto.randomUUID().slice(0, 10)}`;
    const safeExt = params.mimeType === "application/pdf" ? ".pdf" : ".txt";
    const relPath = path.join(params.studentId, `${id}${safeExt}`);
    const fullPath = path.join(getUploadsDir(), relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, params.buffer);

    const record: ResumeRecord = {
      id,
      studentId: params.studentId,
      storagePath: relPath.replace(/\\/g, "/"),
      originalFilename: path.basename(params.originalFilename),
      mimeType: params.mimeType,
      sizeBytes: params.buffer.byteLength,
      extractedText: params.extractedText,
      redactionSummary: params.redactionSummary,
      uploadedAt: new Date().toISOString(),
    };

    const db = readDemoDb();
    db.resumes.unshift(record);
    writeDemoDb(db);
    return record;
  }

  async getResumeById(id: string) {
    return readDemoDb().resumes.find((r) => r.id === id) ?? null;
  }

  async deleteResume(id: string) {
    const db = readDemoDb();
    const found = db.resumes.find((r) => r.id === id);
    if (found) {
      const fullPath = path.join(getUploadsDir(), found.storagePath);
      if (fs.existsSync(fullPath)) {
        try {
          fs.unlinkSync(fullPath);
        } catch {
          // ignore cleanup failure
        }
      }
      db.resumes = db.resumes.filter((r) => r.id !== id);
      writeDemoDb(db);
    }
  }

  async listEvidence(studentId?: string) {
    const list = readDemoDb().skillEvidence;
    const filtered = studentId ? list.filter((e) => e.studentId === studentId) : list;
    return filtered.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async getEvidenceById(id: string) {
    return readDemoDb().skillEvidence.find((e) => e.id === id) ?? null;
  }

  async createEvidence(item: Omit<SkillEvidence, "id" | "createdAt" | "updatedAt">) {
    const db = readDemoDb();
    const now = new Date().toISOString();
    const created: SkillEvidence = {
      ...item,
      id: `ev-${crypto.randomUUID().slice(0, 10)}`,
      createdAt: now,
      updatedAt: now,
    };
    db.skillEvidence.unshift(created);
    writeDemoDb(db);
    return created;
  }

  async updateEvidence(
    id: string,
    patch: Partial<Omit<SkillEvidence, "id" | "studentId" | "createdAt">>
  ) {
    const db = readDemoDb();
    const idx = db.skillEvidence.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    const updated: SkillEvidence = {
      ...db.skillEvidence[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    db.skillEvidence[idx] = updated;
    writeDemoDb(db);
    return updated;
  }

  async deleteEvidence(id: string) {
    const db = readDemoDb();
    const before = db.skillEvidence.length;
    db.skillEvidence = db.skillEvidence.filter((e) => e.id !== id);
    if (db.skillEvidence.length === before) return false;
    writeDemoDb(db);
    return true;
  }

  async listSuggestions(filter: {
    ownerType?: "resume" | "job_description";
    studentId?: string;
    roleId?: string;
    status?: SkillSuggestion["status"];
  }) {
    return readDemoDb()
      .skillSuggestions.filter((s) => {
        if (filter.ownerType && s.ownerType !== filter.ownerType) return false;
        if (filter.studentId && s.studentId !== filter.studentId) return false;
        if (filter.roleId && s.roleId !== filter.roleId) return false;
        if (filter.status && s.status !== filter.status) return false;
        return true;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async getSuggestionById(id: string) {
    return readDemoDb().skillSuggestions.find((s) => s.id === id) ?? null;
  }

  async createSuggestions(
    items: Array<Omit<SkillSuggestion, "id" | "createdAt" | "reviewedAt" | "reviewedBy">>
  ) {
    const db = readDemoDb();
    const now = new Date().toISOString();
    const created = items.map((item) => ({
      ...item,
      id: `sug-${crypto.randomUUID().slice(0, 10)}`,
      createdAt: now,
      reviewedAt: null,
      reviewedBy: null,
    }));
    db.skillSuggestions.unshift(...created);
    writeDemoDb(db);
    return created;
  }

  async updateSuggestion(
    id: string,
    patch: Partial<Pick<SkillSuggestion, "status" | "reviewedAt" | "reviewedBy" | "skillId" | "suggestedLevel" | "suggestedWeight" | "isMandatory">>
  ) {
    const db = readDemoDb();
    const idx = db.skillSuggestions.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    const updated = { ...db.skillSuggestions[idx], ...patch };
    db.skillSuggestions[idx] = updated;
    writeDemoDb(db);
    return updated;
  }

  async listGapReports(studentId: string) {
    return readDemoDb()
      .gapReports.filter((r) => r.studentId === studentId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async saveGapReport(report: GapReport) {
    const db = readDemoDb();
    db.gapReports.unshift(report);
    writeDemoDb(db);
    return report;
  }

  async listProgress(studentId?: string) {
    const list = readDemoDb().progress;
    const filtered = studentId ? list.filter((p) => p.studentId === studentId) : list;
    return filtered.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async upsertProgress(item: Omit<ProgressRecord, "id" | "updatedAt">) {
    const db = readDemoDb();
    const now = new Date().toISOString();
    const idx = db.progress.findIndex(
      (p) => p.studentId === item.studentId && p.resourceId === item.resourceId
    );
    if (idx >= 0) {
      const prev = db.progress[idx];
      const updated: ProgressRecord = {
        ...prev,
        ...item,
        startedAt:
          item.status === "not_started"
            ? null
            : prev.startedAt ?? item.startedAt ?? now,
        completedAt:
          item.status === "completed" ? prev.completedAt ?? now : null,
        updatedAt: now,
      };
      db.progress[idx] = updated;
      writeDemoDb(db);
      return updated;
    }
    const created: ProgressRecord = {
      ...item,
      id: `prg-${crypto.randomUUID().slice(0, 10)}`,
      startedAt: item.status === "not_started" ? null : now,
      completedAt: item.status === "completed" ? now : null,
      updatedAt: now,
    };
    db.progress.unshift(created);
    writeDemoDb(db);
    return created;
  }

  async listAuditLog(filter?: { studentId?: string; limit?: number }) {
    let list = readDemoDb().auditLog;
    if (filter?.studentId) {
      list = list.filter((a) => a.studentId === filter.studentId || a.actorId === filter.studentId);
    }
    const sorted = list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return sorted.slice(0, filter?.limit ?? 100);
  }

  async appendAuditLog(entry: Omit<AuditLogEntry, "id" | "createdAt">) {
    const db = readDemoDb();
    const created: AuditLogEntry = {
      ...entry,
      id: `aud-${crypto.randomUUID().slice(0, 10)}`,
      createdAt: new Date().toISOString(),
    };
    db.auditLog.unshift(created);
    writeDemoDb(db);
    return created;
  }
}

/**
 * Supabase Postgres + Storage implementation using the authenticated server client
 * so Postgres Row-Level Security (RLS) is enforced directly on every query.
 */
class SupabaseDataStore implements DataStore {
  private async client() {
    return createSupabaseServerClient();
  }

  async getUserById(id: string): Promise<AppUser | null> {
    const sb = await this.client();
    const { data } = await sb.from("users").select("*").eq("id", id).single();
    if (!data) return null;
    return {
      id: data.id,
      email: data.email,
      fullName: data.full_name,
      role: data.role,
      department: data.department,
      registerNo: data.register_no,
      isSynthetic: data.is_synthetic,
      createdAt: data.created_at,
    };
  }

  async authenticateDemoUser(): Promise<AppUser | null> {
    throw new Error("Demo auth is disabled when Supabase Auth is configured.");
  }

  async createDemoStudentUser(): Promise<AppUser> {
    throw new Error("Demo signup is disabled when Supabase Auth is configured.");
  }

  async listStudents(): Promise<AppUser[]> {
    const sb = await this.client();
    const { data } = await sb
      .from("users")
      .select("*")
      .eq("role", "student")
      .order("full_name");
    return (data ?? []).map((u) => ({
      id: u.id,
      email: u.email,
      fullName: u.full_name,
      role: u.role,
      department: u.department,
      registerNo: u.register_no,
      isSynthetic: u.is_synthetic,
      createdAt: u.created_at,
    }));
  }

  async getStudentProfile(userId: string): Promise<StudentProfile | null> {
    const sb = await this.client();
    const { data } = await sb
      .from("student_profiles")
      .select("*")
      .eq("user_id", userId)
      .single();
    if (!data) return null;
    return {
      userId: data.user_id,
      headline: data.headline,
      branch: data.branch,
      yearOfStudy: data.year_of_study,
      targetRoleId: data.target_role_id,
      bio: data.bio,
      courses: data.courses ?? [],
      projects: data.projects ?? [],
      updatedAt: data.updated_at,
    };
  }

  async listAllStudentProfiles(): Promise<StudentProfile[]> {
    const sb = await this.client();
    const { data } = await sb.from("student_profiles").select("*");
    return (data ?? []).map((d) => ({
      userId: d.user_id,
      headline: d.headline,
      branch: d.branch,
      yearOfStudy: d.year_of_study,
      targetRoleId: d.target_role_id,
      bio: d.bio,
      courses: d.courses ?? [],
      projects: d.projects ?? [],
      updatedAt: d.updated_at,
    }));
  }

  async upsertStudentProfile(
    userId: string,
    patch: Partial<Omit<StudentProfile, "userId" | "updatedAt">>
  ): Promise<StudentProfile> {
    const sb = await this.client();
    const existing = await this.getStudentProfile(userId);
    const payload = {
      user_id: userId,
      headline: patch.headline ?? existing?.headline ?? "",
      branch: patch.branch ?? existing?.branch ?? "IT",
      year_of_study: patch.yearOfStudy ?? existing?.yearOfStudy ?? 3,
      target_role_id:
        patch.targetRoleId !== undefined
          ? patch.targetRoleId
          : (existing?.targetRoleId ?? null),
      bio: patch.bio ?? existing?.bio ?? "",
      courses: patch.courses ?? existing?.courses ?? [],
      projects: patch.projects ?? existing?.projects ?? [],
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await sb
      .from("student_profiles")
      .upsert(payload)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return {
      userId: data.user_id,
      headline: data.headline,
      branch: data.branch,
      yearOfStudy: data.year_of_study,
      targetRoleId: data.target_role_id,
      bio: data.bio,
      courses: data.courses ?? [],
      projects: data.projects ?? [],
      updatedAt: data.updated_at,
    };
  }

  async listSkills(): Promise<Skill[]> {
    const sb = await this.client();
    const [{ data: skills }, { data: prereqs }] = await Promise.all([
      sb.from("skills").select("*").order("category"),
      sb.from("skill_prerequisites").select("*"),
    ]);
    const prereqMap = new Map<string, string[]>();
    for (const p of prereqs ?? []) {
      const list = prereqMap.get(p.skill_id) ?? [];
      list.push(p.prerequisite_skill_id);
      prereqMap.set(p.skill_id, list);
    }
    return (skills ?? []).map((s) => ({
      id: s.id,
      slug: s.slug,
      name: s.name,
      category: s.category,
      description: s.description,
      aliases: s.aliases ?? [],
      prerequisiteSkillIds: prereqMap.get(s.id) ?? [],
    }));
  }

  async listRoles(): Promise<RoleProfile[]> {
    const sb = await this.client();
    const { data } = await sb
      .from("role_profiles")
      .select("*")
      .order("created_at", { ascending: false });
    return (data ?? []).map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      domain: r.domain,
      experienceLevel: r.experience_level,
      description: r.description,
      rawJdText: r.raw_jd_text,
      sourceLabel: r.source_label,
      isSynthetic: r.is_synthetic,
      createdBy: r.created_by,
      createdAt: r.created_at,
    }));
  }

  async getRoleById(roleId: string): Promise<RoleProfile | null> {
    const sb = await this.client();
    const { data } = await sb
      .from("role_profiles")
      .select("*")
      .eq("id", roleId)
      .single();
    if (!data) return null;
    return {
      id: data.id,
      slug: data.slug,
      title: data.title,
      domain: data.domain,
      experienceLevel: data.experience_level,
      description: data.description,
      rawJdText: data.raw_jd_text,
      sourceLabel: data.source_label,
      isSynthetic: data.is_synthetic,
      createdBy: data.created_by,
      createdAt: data.created_at,
    };
  }

  async createRole(role: Omit<RoleProfile, "id" | "slug" | "createdAt">): Promise<RoleProfile> {
    const sb = await this.client();
    const slugBase = role.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const suffix = crypto.randomUUID().slice(0, 6);
    const id = `role-${slugBase.slice(0, 24)}-${suffix}`;
    const { data, error } = await sb
      .from("role_profiles")
      .insert({
        id,
        slug: `${slugBase}-${suffix}`,
        title: role.title,
        domain: role.domain,
        experience_level: role.experienceLevel,
        description: role.description,
        raw_jd_text: role.rawJdText,
        source_label: role.sourceLabel,
        is_synthetic: role.isSynthetic,
        created_by: role.createdBy,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return {
      id: data.id,
      slug: data.slug,
      title: data.title,
      domain: data.domain,
      experienceLevel: data.experience_level,
      description: data.description,
      rawJdText: data.raw_jd_text,
      sourceLabel: data.source_label,
      isSynthetic: data.is_synthetic,
      createdBy: data.created_by,
      createdAt: data.created_at,
    };
  }

  async listRoleRequirements(roleId?: string): Promise<RoleRequirement[]> {
    const sb = await this.client();
    let query = sb.from("role_requirements").select("*");
    if (roleId) query = query.eq("role_id", roleId);
    const { data } = await query;
    return (data ?? []).map((r) => ({
      id: r.id,
      roleId: r.role_id,
      skillId: r.skill_id,
      requiredLevel: r.required_level,
      weight: r.weight,
      isMandatory: r.is_mandatory,
      rationale: r.rationale,
      sourceSnippet: r.source_snippet ?? undefined,
    }));
  }

  async upsertRoleRequirement(req: Omit<RoleRequirement, "id">): Promise<RoleRequirement> {
    const sb = await this.client();
    const id = `req-${req.roleId}-${req.skillId}`;
    const { data, error } = await sb
      .from("role_requirements")
      .upsert(
        {
          id,
          role_id: req.roleId,
          skill_id: req.skillId,
          required_level: req.requiredLevel,
          weight: req.weight,
          is_mandatory: req.isMandatory,
          rationale: req.rationale,
          source_snippet: req.sourceSnippet ?? null,
        },
        { onConflict: "role_id,skill_id" }
      )
      .select()
      .single();
    if (error) throw new Error(error.message);
    return {
      id: data.id,
      roleId: data.role_id,
      skillId: data.skill_id,
      requiredLevel: data.required_level,
      weight: data.weight,
      isMandatory: data.is_mandatory,
      rationale: data.rationale,
      sourceSnippet: data.source_snippet ?? undefined,
    };
  }

  async listResources(): Promise<LearningResource[]> {
    const sb = await this.client();
    const [{ data: resources }, { data: links }] = await Promise.all([
      sb.from("learning_resources").select("*"),
      sb.from("learning_resource_skills").select("*"),
    ]);
    const skillMap = new Map<string, string[]>();
    for (const l of links ?? []) {
      const list = skillMap.get(l.resource_id) ?? [];
      list.push(l.skill_id);
      skillMap.set(l.resource_id, list);
    }
    return (resources ?? []).map((r) => ({
      id: r.id,
      title: r.title,
      provider: r.provider,
      url: r.url,
      resourceType: r.resource_type,
      difficulty: r.difficulty,
      estimatedHours: Number(r.estimated_hours),
      description: r.description,
      skillIds: skillMap.get(r.id) ?? [],
      isProject: r.is_project,
      curatedBy: r.curated_by,
    }));
  }

  async createResource(res: Omit<LearningResource, "id">): Promise<LearningResource> {
    const sb = await this.client();
    const id = `res-${crypto.randomUUID().slice(0, 8)}`;
    const { error } = await sb.from("learning_resources").insert({
      id,
      title: res.title,
      provider: res.provider,
      url: res.url,
      resource_type: res.resourceType,
      difficulty: res.difficulty,
      estimated_hours: res.estimatedHours,
      description: res.description,
      is_project: res.isProject,
      curated_by: res.curatedBy,
    });
    if (error) throw new Error(error.message);
    if (res.skillIds.length > 0) {
      const { error: linkErr } = await sb.from("learning_resource_skills").insert(
        res.skillIds.map((skillId) => ({ resource_id: id, skill_id: skillId }))
      );
      if (linkErr) {
        await sb.from("learning_resources").delete().eq("id", id);
        throw new Error(linkErr.message);
      }
    }
    return { ...res, id };
  }

  async listResumes(studentId: string): Promise<ResumeRecord[]> {
    const sb = await this.client();
    const { data } = await sb
      .from("resumes")
      .select("*")
      .eq("student_id", studentId)
      .order("uploaded_at", { ascending: false });
    return (data ?? []).map((r) => ({
      id: r.id,
      studentId: r.student_id,
      storagePath: r.storage_path,
      originalFilename: r.original_filename,
      mimeType: r.mime_type,
      sizeBytes: r.size_bytes,
      extractedText: r.extracted_text,
      redactionSummary: r.redaction_summary,
      uploadedAt: r.uploaded_at,
    }));
  }

  async saveResume(params: {
    studentId: string;
    originalFilename: string;
    mimeType: string;
    buffer: Uint8Array;
    extractedText: string;
    redactionSummary: ResumeRecord["redactionSummary"];
  }): Promise<ResumeRecord> {
    const sb = await this.client();
    const safeExt = params.mimeType === "application/pdf" ? ".pdf" : ".txt";
    const storagePath = `${params.studentId}/${crypto.randomUUID()}${safeExt}`;
    const { error: uploadErr } = await sb.storage
      .from("resumes")
      .upload(storagePath, params.buffer, {
        contentType: params.mimeType,
        upsert: false,
      });
    if (uploadErr) throw new Error(`Storage upload failed: ${uploadErr.message}`);

    const { data, error } = await sb
      .from("resumes")
      .insert({
        student_id: params.studentId,
        storage_path: storagePath,
        original_filename: path.basename(params.originalFilename),
        mime_type: params.mimeType,
        size_bytes: params.buffer.byteLength,
        extracted_text: params.extractedText,
        redaction_summary: params.redactionSummary,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return {
      id: data.id,
      studentId: data.student_id,
      storagePath: data.storage_path,
      originalFilename: data.original_filename,
      mimeType: data.mime_type,
      sizeBytes: data.size_bytes,
      extractedText: data.extracted_text,
      redactionSummary: data.redaction_summary,
      uploadedAt: data.uploaded_at,
    };
  }

  async getResumeById(id: string): Promise<ResumeRecord | null> {
    const sb = await this.client();
    const { data } = await sb.from("resumes").select("*").eq("id", id).single();
    if (!data) return null;
    return {
      id: data.id,
      studentId: data.student_id,
      storagePath: data.storage_path,
      originalFilename: data.original_filename,
      mimeType: data.mime_type,
      sizeBytes: data.size_bytes,
      extractedText: data.extracted_text,
      redactionSummary: data.redaction_summary,
      uploadedAt: data.uploaded_at,
    };
  }

  async deleteResume(id: string): Promise<void> {
    const sb = await this.client();
    const found = await this.getResumeById(id);
    if (!found) return;
    await sb.storage.from("resumes").remove([found.storagePath]);
    await sb.from("resumes").delete().eq("id", id);
  }

  async listEvidence(studentId?: string): Promise<SkillEvidence[]> {
    const sb = await this.client();
    let q = sb.from("skill_evidence").select("*").order("updated_at", { ascending: false });
    if (studentId) q = q.eq("student_id", studentId);
    const { data } = await q;
    return (data ?? []).map((e) => ({
      id: e.id,
      studentId: e.student_id,
      skillId: e.skill_id,
      status: e.status,
      level: e.level,
      evidenceType: e.evidence_type,
      evidenceTitle: e.evidence_title,
      evidenceDetail: e.evidence_detail,
      sourceUrl: e.source_url ?? undefined,
      sourceRef: e.source_ref ?? undefined,
      verifiedByFaculty: e.verified_by_faculty,
      verifiedBy: e.verified_by,
      origin: e.origin,
      createdAt: e.created_at,
      updatedAt: e.updated_at,
    }));
  }

  async getEvidenceById(id: string): Promise<SkillEvidence | null> {
    const sb = await this.client();
    const { data } = await sb.from("skill_evidence").select("*").eq("id", id).single();
    if (!data) return null;
    return {
      id: data.id,
      studentId: data.student_id,
      skillId: data.skill_id,
      status: data.status,
      level: data.level,
      evidenceType: data.evidence_type,
      evidenceTitle: data.evidence_title,
      evidenceDetail: data.evidence_detail,
      sourceUrl: data.source_url ?? undefined,
      sourceRef: data.source_ref ?? undefined,
      verifiedByFaculty: data.verified_by_faculty,
      verifiedBy: data.verified_by,
      origin: data.origin,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async createEvidence(
    item: Omit<SkillEvidence, "id" | "createdAt" | "updatedAt">
  ): Promise<SkillEvidence> {
    const sb = await this.client();
    const { data, error } = await sb
      .from("skill_evidence")
      .insert({
        student_id: item.studentId,
        skill_id: item.skillId,
        status: item.status,
        level: item.level,
        evidence_type: item.evidenceType,
        evidence_title: item.evidenceTitle,
        evidence_detail: item.evidenceDetail,
        source_url: item.sourceUrl ?? null,
        source_ref: item.sourceRef ?? null,
        verified_by_faculty: item.verifiedByFaculty,
        verified_by: item.verifiedBy ?? null,
        origin: item.origin,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return {
      id: data.id,
      studentId: data.student_id,
      skillId: data.skill_id,
      status: data.status,
      level: data.level,
      evidenceType: data.evidence_type,
      evidenceTitle: data.evidence_title,
      evidenceDetail: data.evidence_detail,
      sourceUrl: data.source_url ?? undefined,
      sourceRef: data.source_ref ?? undefined,
      verifiedByFaculty: data.verified_by_faculty,
      verifiedBy: data.verified_by,
      origin: data.origin,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async updateEvidence(
    id: string,
    patch: Partial<Omit<SkillEvidence, "id" | "studentId" | "createdAt">>
  ): Promise<SkillEvidence | null> {
    const sb = await this.client();
    const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (patch.status !== undefined) update.status = patch.status;
    if (patch.level !== undefined) update.level = patch.level;
    if (patch.evidenceType !== undefined) update.evidence_type = patch.evidenceType;
    if (patch.evidenceTitle !== undefined) update.evidence_title = patch.evidenceTitle;
    if (patch.evidenceDetail !== undefined) update.evidence_detail = patch.evidenceDetail;
    if (patch.sourceUrl !== undefined) update.source_url = patch.sourceUrl || null;
    if (patch.verifiedByFaculty !== undefined)
      update.verified_by_faculty = patch.verifiedByFaculty;
    if (patch.verifiedBy !== undefined) update.verified_by = patch.verifiedBy;

    const { data, error } = await sb
      .from("skill_evidence")
      .update(update)
      .eq("id", id)
      .select()
      .single();
    if (error || !data) return null;
    return {
      id: data.id,
      studentId: data.student_id,
      skillId: data.skill_id,
      status: data.status,
      level: data.level,
      evidenceType: data.evidence_type,
      evidenceTitle: data.evidence_title,
      evidenceDetail: data.evidence_detail,
      sourceUrl: data.source_url ?? undefined,
      sourceRef: data.source_ref ?? undefined,
      verifiedByFaculty: data.verified_by_faculty,
      verifiedBy: data.verified_by,
      origin: data.origin,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async deleteEvidence(id: string): Promise<boolean> {
    const sb = await this.client();
    const { error } = await sb.from("skill_evidence").delete().eq("id", id);
    return !error;
  }

  async listSuggestions(filter: {
    ownerType?: "resume" | "job_description";
    studentId?: string;
    roleId?: string;
    status?: SkillSuggestion["status"];
  }): Promise<SkillSuggestion[]> {
    const sb = await this.client();
    let q = sb.from("skill_suggestions").select("*").order("created_at", { ascending: false });
    if (filter.ownerType) q = q.eq("owner_type", filter.ownerType);
    if (filter.studentId) q = q.eq("student_id", filter.studentId);
    if (filter.roleId) q = q.eq("role_id", filter.roleId);
    if (filter.status) q = q.eq("status", filter.status);
    const { data } = await q;
    return (data ?? []).map((s) => ({
      id: s.id,
      ownerType: s.owner_type,
      studentId: s.student_id,
      resumeId: s.resume_id,
      roleId: s.role_id,
      skillId: s.skill_id,
      suggestedSkillName: s.suggested_skill_name,
      suggestedLevel: s.suggested_level,
      suggestedWeight: s.suggested_weight,
      isMandatory: s.is_mandatory,
      evidenceSnippet: s.evidence_snippet,
      confidence: Number(s.confidence),
      status: s.status,
      aiLabel: s.ai_label,
      modelName: s.model_name,
      isAiGenerated: s.is_ai_generated,
      snippetVerified: s.snippet_verified,
      createdAt: s.created_at,
      reviewedAt: s.reviewed_at,
      reviewedBy: s.reviewed_by,
    }));
  }

  async getSuggestionById(id: string): Promise<SkillSuggestion | null> {
    const sb = await this.client();
    const { data } = await sb.from("skill_suggestions").select("*").eq("id", id).single();
    if (!data) return null;
    return {
      id: data.id,
      ownerType: data.owner_type,
      studentId: data.student_id,
      resumeId: data.resume_id,
      roleId: data.role_id,
      skillId: data.skill_id,
      suggestedSkillName: data.suggested_skill_name,
      suggestedLevel: data.suggested_level,
      suggestedWeight: data.suggested_weight,
      isMandatory: data.is_mandatory,
      evidenceSnippet: data.evidence_snippet,
      confidence: Number(data.confidence),
      status: data.status,
      aiLabel: data.ai_label,
      modelName: data.model_name,
      isAiGenerated: data.is_ai_generated,
      snippetVerified: data.snippet_verified,
      createdAt: data.created_at,
      reviewedAt: data.reviewed_at,
      reviewedBy: data.reviewed_by,
    };
  }

  async createSuggestions(
    items: Array<Omit<SkillSuggestion, "id" | "createdAt" | "reviewedAt" | "reviewedBy">>
  ): Promise<SkillSuggestion[]> {
    if (items.length === 0) return [];
    const sb = await this.client();
    const { data, error } = await sb
      .from("skill_suggestions")
      .insert(
        items.map((s) => ({
          owner_type: s.ownerType,
          student_id: s.studentId,
          resume_id: s.resumeId,
          role_id: s.roleId,
          skill_id: s.skillId,
          suggested_skill_name: s.suggestedSkillName,
          suggested_level: s.suggestedLevel,
          suggested_weight: s.suggestedWeight,
          is_mandatory: s.isMandatory,
          evidence_snippet: s.evidenceSnippet,
          confidence: s.confidence,
          status: s.status,
          ai_label: s.aiLabel,
          model_name: s.modelName,
          is_ai_generated: s.isAiGenerated,
          snippet_verified: s.snippetVerified,
        }))
      )
      .select();
    if (error) throw new Error(error.message);
    return (data ?? []).map((s) => ({
      id: s.id,
      ownerType: s.owner_type,
      studentId: s.student_id,
      resumeId: s.resume_id,
      roleId: s.role_id,
      skillId: s.skill_id,
      suggestedSkillName: s.suggested_skill_name,
      suggestedLevel: s.suggested_level,
      suggestedWeight: s.suggested_weight,
      isMandatory: s.is_mandatory,
      evidenceSnippet: s.evidence_snippet,
      confidence: Number(s.confidence),
      status: s.status,
      aiLabel: s.ai_label,
      modelName: s.model_name,
      isAiGenerated: s.is_ai_generated,
      snippetVerified: s.snippet_verified,
      createdAt: s.created_at,
      reviewedAt: s.reviewed_at,
      reviewedBy: s.reviewed_by,
    }));
  }

  async updateSuggestion(
    id: string,
    patch: Partial<Pick<SkillSuggestion, "status" | "reviewedAt" | "reviewedBy" | "skillId" | "suggestedLevel" | "suggestedWeight" | "isMandatory">>
  ): Promise<SkillSuggestion | null> {
    const sb = await this.client();
    const update: Record<string, unknown> = {};
    if (patch.status !== undefined) update.status = patch.status;
    if (patch.reviewedAt !== undefined) update.reviewed_at = patch.reviewedAt;
    if (patch.reviewedBy !== undefined) update.reviewed_by = patch.reviewedBy;
    if (patch.skillId !== undefined) update.skill_id = patch.skillId;
    if (patch.suggestedLevel !== undefined) update.suggested_level = patch.suggestedLevel;
    if (patch.suggestedWeight !== undefined) update.suggested_weight = patch.suggestedWeight;
    if (patch.isMandatory !== undefined) update.is_mandatory = patch.isMandatory;
    const { data, error } = await sb
      .from("skill_suggestions")
      .update(update)
      .eq("id", id)
      .select()
      .single();
    if (error || !data) return null;
    return {
      id: data.id,
      ownerType: data.owner_type,
      studentId: data.student_id,
      resumeId: data.resume_id,
      roleId: data.role_id,
      skillId: data.skill_id,
      suggestedSkillName: data.suggested_skill_name,
      suggestedLevel: data.suggested_level,
      suggestedWeight: data.suggested_weight,
      isMandatory: data.is_mandatory,
      evidenceSnippet: data.evidence_snippet,
      confidence: Number(data.confidence),
      status: data.status,
      aiLabel: data.ai_label,
      modelName: data.model_name,
      isAiGenerated: data.is_ai_generated,
      snippetVerified: data.snippet_verified,
      createdAt: data.created_at,
      reviewedAt: data.reviewed_at,
      reviewedBy: data.reviewed_by,
    };
  }

  async listGapReports(studentId: string): Promise<GapReport[]> {
    const sb = await this.client();
    const { data } = await sb
      .from("gap_reports")
      .select("*")
      .eq("student_id", studentId)
      .order("created_at", { ascending: false });
    return (data ?? []).map((g) => ({
      id: g.id,
      studentId: g.student_id,
      roleId: g.role_id,
      roleTitle: g.role_title,
      items: g.items ?? [],
      totalGapScore: Number(g.total_gap_score),
      maxPossibleGapScore: Number(g.max_possible_gap_score),
      demonstratedCount: g.demonstrated_count,
      selfReportedCount: g.self_reported_count,
      missingCount: g.missing_count,
      metCount: g.met_count,
      triggerReason: g.trigger_reason,
      createdAt: g.created_at,
    }));
  }

  async saveGapReport(report: GapReport): Promise<GapReport> {
    const sb = await this.client();
    const { data, error } = await sb
      .from("gap_reports")
      .insert({
        student_id: report.studentId,
        role_id: report.roleId,
        role_title: report.roleTitle,
        items: report.items,
        total_gap_score: report.totalGapScore,
        max_possible_gap_score: report.maxPossibleGapScore,
        demonstrated_count: report.demonstratedCount,
        self_reported_count: report.selfReportedCount,
        missing_count: report.missingCount,
        met_count: report.metCount,
        trigger_reason: report.triggerReason,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return { ...report, id: data.id, createdAt: data.created_at };
  }

  async listProgress(studentId?: string): Promise<ProgressRecord[]> {
    const sb = await this.client();
    let q = sb.from("progress").select("*").order("updated_at", { ascending: false });
    if (studentId) q = q.eq("student_id", studentId);
    const { data } = await q;
    return (data ?? []).map((p) => ({
      id: p.id,
      studentId: p.student_id,
      resourceId: p.resource_id,
      skillId: p.skill_id,
      roleId: p.role_id,
      status: p.status,
      evidenceNote: p.evidence_note,
      evidenceUrl: p.evidence_url ?? undefined,
      startedAt: p.started_at,
      completedAt: p.completed_at,
      updatedAt: p.updated_at,
    }));
  }

  async upsertProgress(item: Omit<ProgressRecord, "id" | "updatedAt">): Promise<ProgressRecord> {
    const sb = await this.client();
    const now = new Date().toISOString();
    const { data, error } = await sb
      .from("progress")
      .upsert(
        {
          student_id: item.studentId,
          resource_id: item.resourceId,
          skill_id: item.skillId,
          role_id: item.roleId,
          status: item.status,
          evidence_note: item.evidenceNote,
          evidence_url: item.evidenceUrl ?? null,
          started_at: item.status === "not_started" ? null : item.startedAt ?? now,
          completed_at: item.status === "completed" ? item.completedAt ?? now : null,
          updated_at: now,
        },
        { onConflict: "student_id,resource_id" }
      )
      .select()
      .single();
    if (error) throw new Error(error.message);
    return {
      id: data.id,
      studentId: data.student_id,
      resourceId: data.resource_id,
      skillId: data.skill_id,
      roleId: data.role_id,
      status: data.status,
      evidenceNote: data.evidence_note,
      evidenceUrl: data.evidence_url ?? undefined,
      startedAt: data.started_at,
      completedAt: data.completed_at,
      updatedAt: data.updated_at,
    };
  }

  async listAuditLog(filter?: { studentId?: string; limit?: number }): Promise<AuditLogEntry[]> {
    const sb = await this.client();
    let q = sb
      .from("audit_log")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(filter?.limit ?? 100);
    if (filter?.studentId) q = q.eq("student_id", filter.studentId);
    const { data } = await q;
    return (data ?? []).map((a) => ({
      id: a.id,
      actorId: a.actor_id,
      actorRole: a.actor_role,
      actorName: a.actor_name,
      action: a.action,
      entityType: a.entity_type,
      entityId: a.entity_id,
      studentId: a.student_id,
      summary: a.summary,
      beforeState: a.before_state,
      afterState: a.after_state,
      createdAt: a.created_at,
    }));
  }

  async appendAuditLog(entry: Omit<AuditLogEntry, "id" | "createdAt">): Promise<AuditLogEntry> {
    const sb = await this.client();
    const { data, error } = await sb
      .from("audit_log")
      .insert({
        actor_id: entry.actorId,
        actor_role: entry.actorRole,
        actor_name: entry.actorName,
        action: entry.action,
        entity_type: entry.entityType,
        entity_id: entry.entityId,
        student_id: entry.studentId,
        summary: entry.summary,
        before_state: entry.beforeState,
        after_state: entry.afterState,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return {
      id: data.id,
      actorId: data.actor_id,
      actorRole: data.actor_role,
      actorName: data.actor_name,
      action: data.action,
      entityType: data.entity_type,
      entityId: data.entity_id,
      studentId: data.student_id,
      summary: data.summary,
      beforeState: data.before_state,
      afterState: data.after_state,
      createdAt: data.created_at,
    };
  }
}

const demoStore = new LocalDemoStore();
const supabaseStore = new SupabaseDataStore();

export function getStore(): DataStore {
  return isSupabaseConfigured() ? supabaseStore : demoStore;
}
