import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { extractSkillSuggestions } from "@/lib/extractor";
import { extractTextFromBuffer } from "@/lib/pdf";
import { getStore } from "@/lib/store";
import { validateUploadedFile } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const resumes = await getStore().listResumes(auth.session.user.id);
  return NextResponse.json({ resumes });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const pastedText = formData.get("pastedText");

    let buffer: Uint8Array;
    let originalFilename: string;
    let mimeType: string;
    let rawText: string;

    if (file instanceof File && file.size > 0) {
      const arrayBuffer = await file.arrayBuffer();
      buffer = new Uint8Array(arrayBuffer);
      const check = validateUploadedFile(file.name, file.type, buffer);
      if (!check.valid || !check.detectedType || !check.normalizedMime) {
        return NextResponse.json(
          { error: check.error || "Invalid uploaded file." },
          { status: 400 }
        );
      }
      originalFilename = file.name;
      mimeType = check.normalizedMime;

      try {
        const extracted = await extractTextFromBuffer(buffer, check.detectedType);
        rawText = extracted.text;
      } catch (err) {
        return NextResponse.json(
          {
            error:
              err instanceof Error
                ? err.message
                : "Could not read text from the uploaded file.",
          },
          { status: 400 }
        );
      }
    } else if (file instanceof File && file.size === 0) {
      return NextResponse.json(
        { error: "Uploaded file is empty (0 bytes)." },
        { status: 400 }
      );
    } else if (typeof pastedText === "string" && pastedText.trim().length >= 20) {
      rawText = pastedText.trim();
      buffer = new TextEncoder().encode(rawText);
      originalFilename = "pasted-resume.txt";
      mimeType = "text/plain";
    } else {
      return NextResponse.json(
        {
          error:
            "Please upload a non-empty PDF/TXT file (max 5 MB) or paste at least 20 characters of resume text.",
        },
        { status: 400 }
      );
    }

    const store = getStore();
    const skills = await store.listSkills();

    const extraction = await extractSkillSuggestions({
      rawText,
      ownerType: "resume",
      skills,
      knownNames: [auth.session.user.fullName],
      knownEmails: [auth.session.user.email],
      knownRegisterNos: auth.session.user.registerNo
        ? [auth.session.user.registerNo]
        : [],
      allowKeywordFallback: true,
    });

    // Save ONLY the redacted text in DB record alongside private binary file.
    const savedResume = await store.saveResume({
      studentId: auth.session.user.id,
      originalFilename,
      mimeType,
      buffer,
      extractedText: extraction.redactedText,
      redactionSummary: extraction.redactionSummary,
    });

    // Queue EVERY extracted skill as PENDING suggestion — never auto-added to skill_evidence!
    const suggestions = await store.createSuggestions(
      extraction.candidates.map((c) => ({
        ownerType: "resume",
        studentId: auth.session.user.id,
        resumeId: savedResume.id,
        roleId: null,
        skillId: c.skillId,
        suggestedSkillName: c.suggestedSkillName,
        suggestedLevel: c.suggestedLevel,
        suggestedWeight: null,
        isMandatory: null,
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
      action: "upload_resume_extract",
      entityType: "resume",
      entityId: savedResume.id,
      studentId: auth.session.user.id,
      summary: `Uploaded "${savedResume.originalFilename}" (${extraction.redactionSummary.totalRemoved} PII redacted), queued ${suggestions.length} pending suggestion(s) via ${extraction.modelName}.`,
      beforeState: null,
      afterState: {
        mode: extraction.mode,
        redactedTotal: extraction.redactionSummary.totalRemoved,
        suggestionsQueued: suggestions.length,
        injectionSignals: extraction.injectionSignals,
      },
    });

    return NextResponse.json(
      {
        resume: savedResume,
        suggestions,
        mode: extraction.mode,
        aiLabel: extraction.aiLabel,
        notice: extraction.notice,
        injectionSignals: extraction.injectionSignals,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Resume upload error:", err);
    return NextResponse.json(
      { error: "Failed to process resume upload." },
      { status: 500 }
    );
  }
}
