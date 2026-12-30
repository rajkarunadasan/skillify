import crypto from "crypto";
import fs from "fs";
import path from "path";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isGeminiConfigured, isSupabaseConfigured } from "@/lib/utils";
import type { AppUser, SessionInfo, UserRole } from "@/lib/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const DEMO_SESSION_COOKIE = "skillpath_demo_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecretPath() {
  return path.join(process.cwd(), ".data", ".session-secret");
}

function getDemoSessionSecret(): string {
  const fromEnv = process.env.SESSION_SECRET?.trim();
  if (fromEnv && fromEnv.length >= 16 && !fromEnv.startsWith("replace-with-")) {
    return fromEnv;
  }
  const secretPath = getSecretPath();
  try {
    if (fs.existsSync(secretPath)) {
      const existing = fs.readFileSync(secretPath, "utf8").trim();
      if (existing.length >= 32) return existing;
    }
    fs.mkdirSync(path.dirname(secretPath), { recursive: true });
    const generated = crypto.randomBytes(32).toString("hex");
    fs.writeFileSync(secretPath, generated, { mode: 0o600 });
    return generated;
  } catch {
    return crypto.randomBytes(32).toString("hex");
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(keyHex, "hex");
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

interface DemoTokenPayload {
  userId: string;
  role: UserRole;
  exp: number;
}

export function signDemoToken(userId: string, role: UserRole): string {
  const payload: DemoTokenPayload = {
    userId,
    role,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getDemoSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyDemoToken(token: string | undefined): DemoTokenPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getDemoSessionSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as DemoTokenPayload;
    if (!payload.userId || (payload.role !== "student" && payload.role !== "faculty")) {
      return null;
    }
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function setDemoSessionCookie(
  response: NextResponse,
  user: AppUser,
  isSecure = process.env.NODE_ENV === "production"
) {
  const token = signDemoToken(user.id, user.role);
  response.cookies.set(DEMO_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecure,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function clearDemoSessionCookie(
  response: NextResponse,
  isSecure = process.env.NODE_ENV === "production"
) {
  response.cookies.set(DEMO_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecure,
    path: "/",
    maxAge: 0,
  });
}

export function isHttpsRequest(req: Request): boolean {
  const proto = req.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim() === "https";
  try {
    return new URL(req.url).protocol === "https:";
  } catch {
    return process.env.NODE_ENV === "production";
  }
}

/**
 * Pure permission checker — exported for unit tests & reused by all server handlers.
 */
export function canAccessStudentData(actor: AppUser, targetStudentId: string): boolean {
  if (actor.role === "faculty") return true;
  return actor.id === targetStudentId;
}

export function canPerformFacultyAction(actor: AppUser): boolean {
  return actor.role === "faculty";
}

export function canModifyEvidence(
  actor: AppUser,
  ownerStudentId: string,
  settingVerifiedFlag: boolean
): boolean {
  if (actor.role === "faculty") return true;
  if (actor.id !== ownerStudentId) return false;
  // Students cannot self-mark evidence as faculty-verified.
  return !settingVerifiedFlag;
}

export async function getServerSession(): Promise<SessionInfo | null> {
  const aiConfigured = isGeminiConfigured();

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) return null;

      const { data: profile } = await supabase
        .from("users")
        .select("id, email, full_name, role, department, register_no, is_synthetic, created_at")
        .eq("id", authUser.id)
        .single();

      if (!profile) return null;
      return {
        user: {
          id: profile.id,
          email: profile.email,
          fullName: profile.full_name,
          role: profile.role,
          department: profile.department,
          registerNo: profile.register_no,
          isSynthetic: profile.is_synthetic,
          createdAt: profile.created_at,
        },
        mode: "supabase",
        aiConfigured,
      };
    } catch {
      return null;
    }
  }

  // Local Demo Mode (signed HttpOnly cookie + server-side user lookup)
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(DEMO_SESSION_COOKIE)?.value;
  const verified = verifyDemoToken(rawToken);
  if (!verified) return null;

  const { getStore } = await import("@/lib/store");
  const user = await getStore().getUserById(verified.userId);
  if (!user) return null;

  return { user, mode: "demo", aiConfigured };
}

export async function requireApiAuth(): Promise<
  { ok: true; session: SessionInfo } | { ok: false; response: NextResponse }
> {
  const session = await getServerSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required. Please sign in." },
        { status: 401 }
      ),
    };
  }
  return { ok: true, session };
}

export async function requireApiFaculty(): Promise<
  { ok: true; session: SessionInfo } | { ok: false; response: NextResponse }
> {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth;
  if (!canPerformFacultyAction(auth.session.user)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Faculty access required. Students cannot access this endpoint." },
        { status: 403 }
      ),
    };
  }
  return auth;
}
