import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { extractSkillSuggestions } from "@/lib/extractor";
import { getStore } from "@/lib/store";
import type { SkillSuggestion } from "@/lib/types";
import { extractRequestSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const parsed = extractRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid extraction input." },
        { status: 400 }
      );
    }

    const { ownerType, text, roleId, resumeId, allowKeywordFallback = true } =
      parsed.data;

    // Only faculty may queue requirements directly against shared role catalogue entries.
    if (ownerType === "job_description" && roleId && auth.session.user.role !== "faculty") {
      return NextResponse.json(
        { error: "Only faculty may queue requirements onto shared job-role profiles." },
        { status: 403 }
      );
    }

    const store = getStore();
    if (ownerType === "job_description" && roleId) {
      const role = await store.getRoleById(roleId);
      if (!role) {
        return NextResponse.json({ error: "Target role not found." }, { status: 404 });
      }
    }

    const skills = await store.listSkills();
    const extraction = await extractSkillSuggestions({
      rawText: text,
      ownerType,
      skills,
      knownNames: ownerType === "resume" ? [auth.session.user.fullName] : [],
      knownEmails: ownerType === "resume" ? [auth.session.user.email] : [],
      knownRegisterNos:
        ownerType === "resume" && auth.session.user.registerNo
          ? [auth.session.user.registerNo]
          : [],
      allowKeywordFallback,
    });

    // Persist pending suggestions ONLY when tied to student's resume/projects or faculty's JD.
    let savedSuggestions: SkillSuggestion[] = [];
    if (ownerType === "resume" || (ownerType === "job_description" && auth.session.user.role === "faculty")) {
      savedSuggestions = await store.createSuggestions(
        extraction.candidates.map((c) => ({
          ownerType,
          studentId: ownerType === "resume" ? auth.session.user.id : null,
          resumeId: ownerType === "resume" ? (resumeId ?? null) : null,
          roleId: ownerType === "job_description" ? (roleId ?? null) : null,
          skillId: c.skillId,
          suggestedSkillName: c.suggestedSkillName,
          suggestedLevel: c.suggestedLevel,
          suggestedWeight: c.suggestedWeight,
          isMandatory: c.isMandatory,
          evidenceSnippet: c.evidenceSnippet,
          confidence: c.confidence,
          status: "pending",
          aiLabel: extraction.aiLabel,
          modelName: extraction.modelName,
          isAiGenerated: extraction.isAiGenerated,
          snippetVerified: c.snippetVerified,
        }))
      );

      await store.appendAuditLog({
        actorId: auth.session.user.id,
        actorRole: auth.session.user.role,
        actorName: auth.session.user.fullName,
        action: ownerType === "resume" ? "extract_resume_text" : "extract_jd_text",
        entityType: ownerType,
        entityId: roleId || resumeId || "text-input",
        studentId: ownerType === "resume" ? auth.session.user.id : null,
        summary: `Extracted ${savedSuggestions.length} pending ${ownerType} suggestion(s) via ${extraction.modelName}.`,
        beforeState: null,
        afterState: {
          mode: extraction.mode,
          redactedTotal: extraction.redactionSummary.totalRemoved,
          injectionSignals: extraction.injectionSignals,
        },
      });
    }

    return NextResponse.json({
      suggestions: savedSuggestions,
      previewCandidates: extraction.candidates,
      redactedText: extraction.redactedText,
      redactionSummary: extraction.redactionSummary,
      injectionSignals: extraction.injectionSignals,
      mode: extraction.mode,
      aiLabel: extraction.aiLabel,
      isAiGenerated: extraction.isAiGenerated,
      notice: extraction.notice,
    });
  } catch {
    return NextResponse.json({ error: "Invalid extraction request." }, { status: 400 });
  }
}
