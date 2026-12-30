import { describe, expect, it } from "vitest";
import {
  canAccessStudentData,
  canModifyEvidence,
  canPerformFacultyAction,
  hashPassword,
  signDemoToken,
  verifyDemoToken,
  verifyPassword,
} from "@/lib/auth";
import type { AppUser } from "@/lib/types";

const studentA: AppUser = {
  id: "stu-001",
  email: "a@example.edu",
  fullName: "Student A",
  role: "student",
  department: "IT",
  registerNo: "SYN-2026-001",
  isSynthetic: true,
  createdAt: "2026-12-28T00:00:00Z",
};

const studentB: AppUser = {
  id: "stu-002",
  email: "b@example.edu",
  fullName: "Student B",
  role: "student",
  department: "CSE",
  registerNo: "SYN-2026-002",
  isSynthetic: true,
  createdAt: "2026-12-28T00:00:00Z",
};

const faculty: AppUser = {
  id: "fac-001",
  email: "fac@example.edu",
  fullName: "Faculty Mentor",
  role: "faculty",
  department: "Placement Cell",
  registerNo: null,
  isSynthetic: true,
  createdAt: "2026-12-28T00:00:00Z",
};

describe("Role-based permission checks", () => {
  it("allows students to view only their own data", () => {
    expect(canAccessStudentData(studentA, "stu-001")).toBe(true);
    expect(canAccessStudentData(studentA, "stu-002")).toBe(false);
    expect(canAccessStudentData(studentB, "stu-001")).toBe(false);
  });

  it("allows faculty to view cohort students and perform faculty actions", () => {
    expect(canAccessStudentData(faculty, "stu-001")).toBe(true);
    expect(canAccessStudentData(faculty, "stu-002")).toBe(true);
    expect(canPerformFacultyAction(faculty)).toBe(true);
    expect(canPerformFacultyAction(studentA)).toBe(false);
  });

  it("blocks students from self-verifying evidence or editing other students", () => {
    expect(canModifyEvidence(studentA, "stu-001", false)).toBe(true);
    expect(canModifyEvidence(studentA, "stu-001", true)).toBe(false);
    expect(canModifyEvidence(studentA, "stu-002", false)).toBe(false);
    expect(canModifyEvidence(faculty, "stu-001", true)).toBe(true);
  });
});

describe("Session signing and password hashing", () => {
  it("verifies valid scrypt hashes and rejects wrong passwords", () => {
    const hash = hashPassword("StrongPass!2026");
    expect(verifyPassword("StrongPass!2026", hash)).toBe(true);
    expect(verifyPassword("WrongPass", hash)).toBe(false);
    expect(hash.includes("StrongPass!2026")).toBe(false);
  });

  it("signs and verifies session tokens while rejecting tampering", () => {
    const token = signDemoToken("stu-001", "student");
    const parsed = verifyDemoToken(token);
    expect(parsed?.userId).toBe("stu-001");
    expect(parsed?.role).toBe("student");

    // Attempt privilege escalation by modifying payload
    const [, sig] = token.split(".");
    const forgedPayload = Buffer.from(
      JSON.stringify({ userId: "stu-001", role: "faculty", exp: 9999999999 }),
      "utf8"
    ).toString("base64url");
    expect(verifyDemoToken(`${forgedPayload}.${sig}`)).toBeNull();
    expect(verifyDemoToken("invalid-token")).toBeNull();
    expect(verifyDemoToken(undefined)).toBeNull();
  });
});
