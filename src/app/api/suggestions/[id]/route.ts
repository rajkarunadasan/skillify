import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { getStore } from "@/lib/store";
import { suggestionReviewSchema } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const store = getStore();
  const suggestion = await store.getSuggestionById(id);
  if (!suggestion) {
    return NextResponse.json({ error: "Suggestion not found." }, { status: 404 });
  }

  // Strict authorization: students can only review their own resume suggestions.
  if (auth.session.user.role !== "faculty") {
    if (
      suggestion.ownerType !== "resume" ||
      suggestion.studentId !== auth.session.user.id
    ) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }
  }

  if (suggestion.status !== "pending") {
    return NextResponse.json(
      { error: "This suggestion has already been reviewed." },
      { status: 409 }
    );
  }

  try {
    const body = await req.json();
    const parsed = suggestionReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review payload." },
        { status: 400 }
      );
    }

    const { decision } = parsed.data;
    const now = new Date().toISOString();

    if (decision === "rejected") {
      const updated = await store.updateSuggestion(id, {
        status: "rejected",
        reviewedAt: now,
        reviewedBy: auth.session.user.id,
      });
      await store.appendAuditLog({
        actorId: auth.session.user.id,
        actorRole: auth.session.user.role,
        actorName: auth.session.user.fullName,
        action: "reject_suggestion",
        entityType: "skill_suggestion",
        entityId: id,
        studentId: suggestion.studentId,
        summary: `Rejected suggestion "${suggestion.suggestedSkillName}".`,
        beforeState: { status: suggestion.status },
        afterState: { status: "rejected" },
      });
      return NextResponse.json({ suggestion: updated });
    }

    // Approved or edited: requires valid taxonomy skillId to enter skill_evidence or role_requirements
    const targetSkillId =
      parsed.data.skillId !== undefined ? parsed.data.skillId : suggestion.skillId;
    const skills = await store.listSkills();
    const skill = skills.find((s) => s.id === targetSkillId);
    if (!skill) {
      return NextResponse.json(
        {
          error:
            "Please map this suggestion to a skill from the curated taxonomy before approving.",
        },
        { status: 400 }
      );
    }

    const finalLevel = parsed.data.level ?? suggestion.suggestedLevel;
    const updatedSuggestion = await store.updateSuggestion(id, {
      status: decision,
      skillId: skill.id,
      suggestedLevel: finalLevel,
      suggestedWeight:
        suggestion.ownerType === "job_description"
          ? (parsed.data.weight ?? suggestion.suggestedWeight ?? 3)
          : null,
      isMandatory:
        suggestion.ownerType === "job_description"
          ? (parsed.data.isMandatory ?? suggestion.isMandatory ?? false)
          : null,
      reviewedAt: now,
      reviewedBy: auth.session.user.id,
    });

    if (suggestion.ownerType === "resume" && suggestion.studentId) {
      const evStatus = parsed.data.evidenceStatus ?? "self_reported";
      const createdEvidence = await store.createEvidence({
        studentId: suggestion.studentId,
        skillId: skill.id,
        status: evStatus,
        level: finalLevel,
        evidenceType: evStatus === "demonstrated" ? "resume" : "manual",
        evidenceTitle:
          parsed.data.evidenceTitle?.trim() ||
          `${skill.name} (approved from extraction)`,
        evidenceDetail:
          parsed.data.evidenceDetail?.trim() || suggestion.evidenceSnippet,
        sourceRef: suggestion.resumeId ?? "extraction",
        verifiedByFaculty: false,
        verifiedBy: null,
        origin: suggestion.isAiGenerated ? "ai_approved" : "manual",
      });

      await store.appendAuditLog({
        actorId: auth.session.user.id,
        actorRole: auth.session.user.role,
        actorName: auth.session.user.fullName,
        action: "approve_resume_suggestion",
        entityType: "skill_suggestion",
        entityId: id,
        studentId: suggestion.studentId,
        summary: `${decision === "edited" ? "Edited & approved" : "Approved"} "${skill.name}" as ${evStatus} (${finalLevel}).`,
        beforeState: { status: suggestion.status },
        afterState: { status: decision, evidenceId: createdEvidence.id },
      });

      return NextResponse.json({
        suggestion: updatedSuggestion,
        evidence: createdEvidence,
      });
    }

    if (
      suggestion.ownerType === "job_description" &&
      suggestion.roleId &&
      auth.session.user.role === "faculty"
    ) {
      const reqRecord = await store.upsertRoleRequirement({
        roleId: suggestion.roleId,
        skillId: skill.id,
        requiredLevel: finalLevel,
        weight: parsed.data.weight ?? suggestion.suggestedWeight ?? 3,
        isMandatory: parsed.data.isMandatory ?? suggestion.isMandatory ?? false,
        rationale: `Approved from JD snippet: "${suggestion.evidenceSnippet.slice(0, 120)}"`,
        sourceSnippet: suggestion.evidenceSnippet,
      });

      await store.appendAuditLog({
        actorId: auth.session.user.id,
        actorRole: auth.session.user.role,
        actorName: auth.session.user.fullName,
        action: "approve_jd_suggestion",
        entityType: "role_requirement",
        entityId: reqRecord.id,
        studentId: null,
        summary: `Approved JD requirement "${skill.name}" (${finalLevel}, weight ${reqRecord.weight}).`,
        beforeState: { status: suggestion.status },
        afterState: { roleId: suggestion.roleId, requirementId: reqRecord.id },
      });

      return NextResponse.json({
        suggestion: updatedSuggestion,
        requirement: reqRecord,
      });
    }

    return NextResponse.json({ suggestion: updatedSuggestion });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
