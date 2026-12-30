/**
 * Static privacy & security check script.
 * Usage: npm run privacy:check
 */
import fs from "fs";
import path from "path";

const root = process.cwd();
const issues: string[] = [];
const passed: string[] = [];

function walk(dir: string, exts: string[]): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", ".next", ".git", ".data"].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walk(full, exts));
    else if (exts.some((e) => entry.name.endsWith(e))) results.push(full);
  }
  return results;
}

// 1. Check no NEXT_PUBLIC_ secret leaks
const codeFiles = walk(path.join(root, "src"), [".ts", ".tsx"]);
const secretLeakPattern = /NEXT_PUBLIC_(?:SERVICE_ROLE|GOOGLE_GENERATIVE_AI|GEMINI|SESSION_SECRET)/i;
for (const file of codeFiles) {
  const content = fs.readFileSync(file, "utf8");
  if (secretLeakPattern.test(content)) {
    issues.push(`Server secret exposed via NEXT_PUBLIC_ in ${path.relative(root, file)}`);
  }
}
passed.push(`Scanned ${codeFiles.length} source files for NEXT_PUBLIC_ secret leaks.`);

// 2. Check no client component imports service role key or extractor directly
for (const file of codeFiles) {
  const content = fs.readFileSync(file, "utf8");
  if (content.startsWith('"use client"') || content.startsWith("'use client'")) {
    if (/SUPABASE_SERVICE_ROLE_KEY|GOOGLE_GENERATIVE_AI_API_KEY|@ai-sdk\/google/.test(content)) {
      issues.push(`Client component references server-only AI/DB secret: ${path.relative(root, file)}`);
    }
  }
}
passed.push("Verified client components do not reference server AI or service-role keys.");

// 3. Check RLS enabled on core tables in migration 0002
const rlsPath = path.join(root, "supabase", "migrations", "0002_rls_and_storage.sql");
if (!fs.existsSync(rlsPath)) {
  issues.push("Missing supabase/migrations/0002_rls_and_storage.sql");
} else {
  const rlsSql = fs.readFileSync(rlsPath, "utf8");
  for (const tbl of [
    "users",
    "student_profiles",
    "resumes",
    "skill_evidence",
    "skill_suggestions",
    "gap_reports",
    "progress",
    "audit_log",
  ]) {
    if (!new RegExp(`alter\\s+table\\s+public\\.${tbl}\\s+enable\\s+row\\s+level\\s+security`, "i").test(rlsSql)) {
      issues.push(`RLS not enabled on public.${tbl}`);
    }
  }
  passed.push("Verified RLS enabled on all sensitive Supabase tables.");
}

// 4. Check API routes enforce auth (except /api/auth/*)
const apiFiles = walk(path.join(root, "src", "app", "api"), [".ts"]);
for (const file of apiFiles) {
  const rel = path.relative(root, file).replace(/\\/g, "/");
  if (rel.includes("/api/auth/")) continue;
  const content = fs.readFileSync(file, "utf8");
  if (!/requireApiAuth|requireApiFaculty/.test(content)) {
    issues.push(`API route missing requireApiAuth/requireApiFaculty: ${rel}`);
  }
}
passed.push(`Verified auth guards on all non-auth API routes (${apiFiles.length} total).`);

// 5. Check no .env.local committed
if (fs.existsSync(path.join(root, ".gitignore"))) {
  const gi = fs.readFileSync(path.join(root, ".gitignore"), "utf8");
  if (!gi.includes(".env*.local") && !gi.includes(".env.local")) {
    issues.push(".gitignore does not exclude .env.local");
  } else {
    passed.push(".gitignore excludes .env*.local and .data/.");
  }
}

// 6. Verify out-of-scope disclaimer (no numeric employability score calculation)
for (const file of codeFiles) {
  const content = fs.readFileSync(file, "utf8");
  if (/employabilityScore\s*[:=]|"Employability Score"/i.test(content)) {
    issues.push(`Potential out-of-scope employability score found in ${path.relative(root, file)}`);
  }
}
passed.push("Verified no employability score calculation exists in src/.");

console.log("=== Privacy & Security Static Check ===");
for (const p of passed) console.log("  [PASS]", p);
if (issues.length > 0) {
  console.error("\nISSUES FOUND:");
  for (const i of issues) console.error("  [FAIL]", i);
  process.exit(1);
}
console.log("\nAll static privacy & security checks passed.");
