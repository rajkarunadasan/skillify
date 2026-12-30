import { z } from "zod";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export const skillLevelSchema = z.enum(["beginner", "intermediate", "advanced"]);
export const evidenceStatusSchema = z.enum(["demonstrated", "self_reported"]);
export const evidenceTypeSchema = z.enum([
  "project",
  "course",
  "resume",
  "manual",
  "progress",
  "faculty_verified",
]);
export const progressStatusSchema = z.enum([
  "not_started",
  "in_progress",
  "completed",
]);

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const signupSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(80),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
  branch: z.string().trim().min(2).max(20).default("IT"),
  yearOfStudy: z.coerce.number().int().min(1).max(5).default(3),
  registerNo: z.string().trim().max(30).optional(),
});

export const courseSchema = z.object({
  id: z.string().min(1).max(80).optional(),
  code: z.string().trim().min(2, "Course code is required.").max(20),
  title: z.string().trim().min(2, "Course title is required.").max(120),
  gradeOrStatus: z.string().trim().min(1).max(30),
  completedTerm: z.string().trim().min(1).max(30),
});

export const projectSchema = z.object({
  id: z.string().min(1).max(80).optional(),
  title: z.string().trim().min(2, "Project title is required.").max(120),
  description: z.string().trim().min(5, "Brief description is required.").max(600),
  techStack: z.array(z.string().trim().min(1).max(40)).max(20),
  repoOrDemoUrl: z
    .string()
    .trim()
    .url("URL must start with https:// or http://")
    .refine((u) => /^https?:\/\//i.test(u), "Only http/https links are allowed.")
    .optional()
    .or(z.literal("")),
});

export const profileUpdateSchema = z.object({
  headline: z.string().trim().max(160).optional(),
  branch: z.string().trim().min(2).max(20).optional(),
  yearOfStudy: z.coerce.number().int().min(1).max(5).optional(),
  targetRoleId: z.string().trim().max(80).nullable().optional(),
  bio: z.string().trim().max(800).optional(),
  courses: z.array(courseSchema).max(40).optional(),
  projects: z.array(projectSchema).max(25).optional(),
});

export const evidenceCreateSchema = z.object({
  studentId: z.string().trim().max(80).optional(),
  skillId: z.string().trim().min(1, "Please select a skill.").max(80),
  status: evidenceStatusSchema,
  level: skillLevelSchema,
  evidenceType: evidenceTypeSchema.default("manual"),
  evidenceTitle: z.string().trim().min(2, "Evidence title is required.").max(140),
  evidenceDetail: z.string().trim().max(600).default(""),
  sourceUrl: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || /^https?:\/\//i.test(v),
      "Evidence link must start with https:// or http://."
    )
    .optional(),
  sourceRef: z.string().trim().max(120).optional(),
  verifiedByFaculty: z.boolean().optional(),
});

export const evidenceUpdateSchema = z.object({
  status: evidenceStatusSchema.optional(),
  level: skillLevelSchema.optional(),
  evidenceType: evidenceTypeSchema.optional(),
  evidenceTitle: z.string().trim().min(2).max(140).optional(),
  evidenceDetail: z.string().trim().max(600).optional(),
  sourceUrl: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || /^https?:\/\//i.test(v),
      "Evidence link must start with https:// or http://."
    )
    .optional(),
  verifiedByFaculty: z.boolean().optional(),
  correctionNote: z.string().trim().max(300).optional(),
});

export const suggestionReviewSchema = z.object({
  decision: z.enum(["approved", "edited", "rejected"]),
  skillId: z.string().trim().max(80).nullable().optional(),
  level: skillLevelSchema.optional(),
  weight: z.coerce.number().int().min(1).max(5).optional(),
  isMandatory: z.boolean().optional(),
  evidenceStatus: evidenceStatusSchema.optional(),
  evidenceTitle: z.string().trim().max(140).optional(),
  evidenceDetail: z.string().trim().max(600).optional(),
});

export const extractRequestSchema = z.object({
  ownerType: z.enum(["resume", "job_description"]),
  text: z.string().trim().min(20, "Please provide at least 20 characters of text.").max(50_000),
  roleId: z.string().trim().max(80).optional(),
  resumeId: z.string().trim().max(80).optional(),
  allowKeywordFallback: z.boolean().optional(),
});

export const progressUpdateSchema = z.object({
  resourceId: z.string().trim().min(1).max(100),
  skillId: z.string().trim().min(1).max(80),
  roleId: z.string().trim().max(80).nullable().optional(),
  status: progressStatusSchema,
  evidenceNote: z.string().trim().max(500).default(""),
  evidenceUrl: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || /^https?:\/\//i.test(v),
      "Completion link must start with https:// or http://."
    )
    .optional(),
  promoteToDemonstrated: z.boolean().optional(),
});

export const roleCreateSchema = z.object({
  title: z.string().trim().min(3).max(120),
  domain: z.string().trim().min(2).max(60),
  experienceLevel: z.string().trim().min(2).max(40).default("Entry / Intern"),
  description: z.string().trim().min(10).max(600),
  rawJdText: z.string().trim().min(30, "Paste the full job description (at least 30 chars).").max(40_000),
});

export const resourceCreateSchema = z.object({
  title: z.string().trim().min(3).max(140),
  provider: z.string().trim().min(2).max(80),
  url: z
    .string()
    .trim()
    .url("Valid https:// URL required.")
    .refine((u) => /^https:\/\//i.test(u), "Curated catalogue links must use https://."),
  resourceType: z.enum(["course", "docs", "tutorial", "project", "practice"]),
  difficulty: skillLevelSchema,
  estimatedHours: z.coerce.number().min(0.5).max(200),
  description: z.string().trim().min(5).max(500),
  skillIds: z.array(z.string().trim().min(1)).min(1, "Map to at least one skill."),
  isProject: z.boolean().default(false),
});

/**
 * Strict schema for LLM extraction output — validated before ANY suggestion is stored.
 */
export const llmExtractedSkillSchema = z.object({
  skillName: z.string().trim().min(1).max(60),
  matchedTaxonomySlug: z.string().trim().max(50).nullable().optional(),
  level: skillLevelSchema,
  weight: z.number().int().min(1).max(5).nullable().optional(),
  isMandatory: z.boolean().nullable().optional(),
  evidenceSnippet: z.string().trim().min(3).max(260),
  confidence: z.number().min(0).max(1),
});

export const llmExtractionOutputSchema = z.object({
  skills: z.array(llmExtractedSkillSchema).max(30),
});

export type LlmExtractionOutput = z.infer<typeof llmExtractionOutputSchema>;

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  detectedType?: "pdf" | "text";
  normalizedMime?: string;
}

const ALLOWED_EXTENSIONS = new Set([".pdf", ".txt", ".md"]);
const ALLOWED_MIMES = new Set([
  "application/pdf",
  "text/plain",
  "text/markdown",
  "application/octet-stream", // checked against extension + magic bytes
  "",
]);

/**
 * Strict upload validation: extension, MIME, size limit, empty check, and PDF magic bytes.
 */
export function validateUploadedFile(
  filename: string,
  mimeType: string,
  buffer: Uint8Array
): FileValidationResult {
  const cleanName = filename.trim();
  if (!cleanName) {
    return { valid: false, error: "Uploaded file has an empty filename." };
  }
  if (buffer.byteLength === 0) {
    return { valid: false, error: "Uploaded file is empty (0 bytes)." };
  }
  if (buffer.byteLength > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      error: `File exceeds the ${MAX_UPLOAD_BYTES / (1024 * 1024)} MB upload limit.`,
    };
  }

  const lowerName = cleanName.toLowerCase();
  const dotIdx = lowerName.lastIndexOf(".");
  const ext = dotIdx >= 0 ? lowerName.slice(dotIdx) : "";
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return {
      valid: false,
      error: `Unsupported file type "${ext || "unknown"}". Only PDF (.pdf) and plain text (.txt, .md) files are allowed.`,
    };
  }

  const lowerMime = (mimeType || "").toLowerCase().split(";")[0].trim();
  if (!ALLOWED_MIMES.has(lowerMime)) {
    return {
      valid: false,
      error: `Unsupported MIME type "${lowerMime}". Only PDF and plain text files are accepted.`,
    };
  }

  if (ext === ".pdf") {
    // Check PDF magic header bytes: "%PDF-" (0x25 0x50 0x44 0x46 0x2D)
    const isPdfMagic =
      buffer.byteLength >= 5 &&
      buffer[0] === 0x25 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x44 &&
      buffer[3] === 0x46 &&
      buffer[4] === 0x2d;
    if (!isPdfMagic) {
      return {
        valid: false,
        error: "File claims to be a PDF (.pdf) but does not contain a valid PDF header.",
      };
    }
    return { valid: true, detectedType: "pdf", normalizedMime: "application/pdf" };
  }

  // Reject binary payloads disguised as .txt / .md (check for null bytes in first 1KB)
  const sampleLen = Math.min(1024, buffer.byteLength);
  for (let i = 0; i < sampleLen; i++) {
    if (buffer[i] === 0x00) {
      return {
        valid: false,
        error: "Text file appears to contain binary data and was rejected.",
      };
    }
  }

  return {
    valid: true,
    detectedType: "text",
    normalizedMime: ext === ".md" ? "text/markdown" : "text/plain",
  };
}
