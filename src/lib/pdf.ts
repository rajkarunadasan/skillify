import { extractText, getDocumentProxy } from "unpdf";
import { sanitizeUntrustedText } from "@/lib/privacy";

export async function extractTextFromBuffer(
  buffer: Uint8Array,
  detectedType: "pdf" | "text"
): Promise<{ text: string; pages?: number }> {
  if (detectedType === "text") {
    const raw = new TextDecoder("utf-8", { fatal: false }).decode(buffer);
    const cleaned = sanitizeUntrustedText(raw);
    if (cleaned.length === 0) {
      throw new Error("The uploaded text file contained no readable text.");
    }
    return { text: cleaned };
  }

  // Safe PDF parsing with unpdf (zero native canvas dependencies)
  const pdf = await getDocumentProxy(buffer);
  try {
    const result = await extractText(pdf, { mergePages: true });
    const rawText = Array.isArray(result.text) ? result.text.join("\n") : result.text;
    const cleaned = sanitizeUntrustedText(rawText || "");
    if (cleaned.length === 0) {
      throw new Error(
        "No machine-readable text found in this PDF (it may be a scanned image). Please upload a text-based PDF or paste your resume text."
      );
    }
    return { text: cleaned, pages: result.totalPages };
  } finally {
    await pdf.loadingTask.destroy();
  }
}
