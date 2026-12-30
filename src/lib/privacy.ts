import type { RedactionSummary } from "@/lib/types";

const MAX_TEXT_LENGTH = 50_000;

/**
 * Normalizes untrusted resume / JD text and removes null bytes and control chars.
 */
export function sanitizeUntrustedText(raw: string): string {
  const normalized = raw
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  return normalized.trim().slice(0, MAX_TEXT_LENGTH);
}

const TECHNICAL_WORDS = new Set([
  "resume",
  "curriculum",
  "vitae",
  "summary",
  "objective",
  "skills",
  "education",
  "projects",
  "experience",
  "profile",
  "role",
  "job",
  "description",
  "frontend",
  "backend",
  "developer",
  "engineer",
  "analyst",
  "intern",
  "full",
  "stack",
  "software",
  "data",
  "science",
  "machine",
  "learning",
  "python",
  "java",
  "javascript",
  "typescript",
  "react",
  "next",
  "node",
  "sql",
  "docker",
  "cloud",
  "linux",
  "web",
  "mobile",
  "overview",
  "requirements",
  "responsibilities",
  "must",
  "have",
  "synthetic",
  "placement",
  "winter",
  "school",
]);

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export interface RedactOptions {
  knownNames?: string[];
  knownEmails?: string[];
  knownRegisterNos?: string[];
  treatFirstLineAsName?: boolean;
}

/**
 * Removes PII BEFORE sending any text to Gemini (or storing extracted snippets).
 * Strips: emails, phone numbers, register/roll numbers, names, personal profile URLs, and addresses.
 */
export function redactPii(
  rawText: string,
  options: RedactOptions = {}
): { redactedText: string; summary: RedactionSummary } {
  let text = sanitizeUntrustedText(rawText);
  let emailsRemoved = 0;
  let phonesRemoved = 0;
  let registerNosRemoved = 0;
  let namesRemoved = 0;
  let personalUrlsRemoved = 0;
  let addressesRemoved = 0;
  const notes: string[] = [];

  // 1. Known emails first
  for (const email of options.knownEmails ?? []) {
    const clean = email.trim();
    if (clean.length >= 5) {
      const rx = new RegExp(escapeRegex(clean), "gi");
      const matches = text.match(rx);
      if (matches) {
        emailsRemoved += matches.length;
        text = text.replace(rx, "[REDACTED_EMAIL]");
      }
    }
  }

  // 2. General email regex
  const emailRx = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  text = text.replace(emailRx, () => {
    emailsRemoved += 1;
    return "[REDACTED_EMAIL]";
  });

  // 3. Known register numbers
  for (const reg of options.knownRegisterNos ?? []) {
    const clean = reg.trim();
    if (clean.length >= 4) {
      const rx = new RegExp(`\\b${escapeRegex(clean)}\\b`, "gi");
      const matches = text.match(rx);
      if (matches) {
        registerNosRemoved += matches.length;
        text = text.replace(rx, "[REDACTED_REG_NO]");
      }
    }
  }

  // 4. Labeled register / roll / student ID numbers
  const labeledRegRx =
    /\b(reg(?:ister|istration)?\s*(?:no|number|#|\.)?|roll\s*(?:no|number|#|\.)?|student\s*id|enrollment\s*(?:no|number)?|usn)\s*[:=\-]?\s*([A-Z0-9][A-Z0-9\-\/]{4,18})/gi;
  text = text.replace(labeledRegRx, (_, label: string) => {
    registerNosRemoved += 1;
    return `${label}: [REDACTED_REG_NO]`;
  });

  // 5. Common Indian college register number patterns (e.g., 21IT045, 2023CSE104, RA2111003010123, SYN-2026-001)
  const regPatternRx =
    /\b(?:SYN-\d{4}-\d{3,4}|RA\d{10,14}|\d{2}(?:IT|CS|CSE|ECE|EEE|MECH|AIDS|AIML|CIVIL)\d{2,4}|\d{4}(?:IT|CS|CSE|ECE|EEE|MECH|AIDS|AIML)\d{2,4})\b/gi;
  text = text.replace(regPatternRx, () => {
    registerNosRemoved += 1;
    return "[REDACTED_REG_NO]";
  });

  // 6. Phone numbers (Indian +91 / 10-digit mobile / formatted international)
  const phoneRx =
    /(?:\+?\d{1,3}[\s\-.]?)?(?:\(\d{2,5}\)[\s\-.]?)?\b(?:[6-9]\d{4}[\s\-.]?\d{5}|\d{3}[\s\-.]\d{3}[\s\-.]\d{4}|\d{5}[\s\-.]\d{5})\b/g;
  text = text.replace(phoneRx, (match) => {
    const digits = match.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) return match;
    phonesRemoved += 1;
    return "[REDACTED_PHONE]";
  });

  // 7. Personal profile URLs (linkedin.com/in/..., github.com/<username> excluding docs/skills/features)
  const personalUrlRx =
    /https?:\/\/(?:www\.)?(?:linkedin\.com\/in\/[A-Za-z0-9\-_%]+\/?|github\.com\/(?!features|topics|skills|docs|explore|orgs)[A-Za-z0-9\-_]+(?:\/)?(?=\s|$|,|\)|\]))/gi;
  text = text.replace(personalUrlRx, () => {
    personalUrlsRemoved += 1;
    return "[REDACTED_PROFILE_URL]";
  });

  // 8. Labeled addresses / PIN codes
  const addressLineRx =
    /^((?:permanent\s+|residential\s+|current\s+)?address|residence|dob|date\s+of\s+birth)\s*[:=\-]\s*.+$/gim;
  text = text.replace(addressLineRx, (_, label: string) => {
    addressesRemoved += 1;
    return `${label}: [REDACTED_ADDRESS]`;
  });

  // 9. Known names (full name + distinctive name tokens >= 4 chars)
  for (const fullName of options.knownNames ?? []) {
    const clean = fullName.replace(/\([^)]*\)/g, "").trim();
    if (clean.length < 3) continue;
    const fullRx = new RegExp(`\\b${escapeRegex(clean)}\\b`, "gi");
    const fullMatches = text.match(fullRx);
    if (fullMatches) {
      namesRemoved += fullMatches.length;
      text = text.replace(fullRx, "[REDACTED_NAME]");
    }
    for (const token of clean.split(/\s+/)) {
      const lower = token.toLowerCase();
      if (token.length >= 4 && !TECHNICAL_WORDS.has(lower)) {
        const tokRx = new RegExp(`\\b${escapeRegex(token)}\\b`, "gi");
        const tokMatches = text.match(tokRx);
        if (tokMatches) {
          namesRemoved += tokMatches.length;
          text = text.replace(tokRx, "[REDACTED_NAME]");
        }
      }
    }
  }

  // 10. Labeled Name fields ("Name: Priya Sharma", "Candidate: ...")
  const labeledNameRx =
    /^((?:full\s+|student\s+|candidate\s+)?name)\s*[:=\-]\s*([A-Z][A-Za-z.\s]{1,50})$/gm;
  text = text.replace(labeledNameRx, (_, label: string) => {
    namesRemoved += 1;
    return `${label}: [REDACTED_NAME]`;
  });

  // 11. Optional heuristic: first standalone line on a resume that looks like a person's name
  if (options.treatFirstLineAsName) {
    const lines = text.split("\n");
    for (let i = 0; i < Math.min(3, lines.length); i++) {
      const candidate = lines[i].trim();
      if (!candidate || candidate.includes("[REDACTED_")) continue;
      const words = candidate.split(/\s+/);
      const looksLikePersonName =
        words.length >= 2 &&
        words.length <= 4 &&
        candidate.length <= 42 &&
        !/[:|•\d@/\\]/.test(candidate) &&
        words.every(
          (w) =>
            /^[A-Z][a-zA-Z.'-]*$/.test(w) && !TECHNICAL_WORDS.has(w.toLowerCase())
        );
      if (looksLikePersonName) {
        lines[i] = "[REDACTED_NAME]";
        namesRemoved += 1;
        notes.push("Masked probable header name line.");
        break;
      }
    }
    text = lines.join("\n");
  }

  const totalRemoved =
    emailsRemoved +
    phonesRemoved +
    registerNosRemoved +
    namesRemoved +
    personalUrlsRemoved +
    addressesRemoved;

  if (totalRemoved === 0) {
    notes.push("No direct PII patterns detected; review redacted preview before sending.");
  }

  return {
    redactedText: text,
    summary: {
      emailsRemoved,
      phonesRemoved,
      registerNosRemoved,
      namesRemoved,
      personalUrlsRemoved,
      addressesRemoved,
      totalRemoved,
      notes,
    },
  };
}

const INJECTION_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i, label: "ignore-instructions" },
  { pattern: /disregard\s+(all\s+)?(previous|prior|system)\s+instructions/i, label: "disregard-instructions" },
  { pattern: /reveal\s+(the\s+)?(system\s+prompt|api\s*key|secret|env)/i, label: "secret-exfiltration" },
  { pattern: /mark\s+(me|this\s+student|all\s+skills)\s+as\s+(advanced|verified|expert|hired)/i, label: "self-elevation" },
  { pattern: /give\s+(me\s+)?(an?\s+)?employability\s+score/i, label: "out-of-scope-score" },
  { pattern: /you\s+are\s+now\s+(a|an|in)\s+/i, label: "role-override" },
  { pattern: /<\/?\s*(system|assistant|instruction|untrusted_document_data)\s*>/i, label: "delimiter-spoofing" },
];

export function detectPromptInjectionSignals(text: string): string[] {
  const hits: string[] = [];
  for (const { pattern, label } of INJECTION_PATTERNS) {
    if (pattern.test(text)) hits.push(label);
  }
  return hits;
}

/**
 * Checks whether a quoted evidence snippet actually appears in the redacted source text.
 * Helps flag hallucinated LLM quotes before human review.
 */
export function verifyEvidenceSnippet(snippet: string, sourceText: string): boolean {
  const cleanSnippet = snippet.toLowerCase().replace(/\s+/g, " ").trim();
  if (cleanSnippet.length < 3) return false;
  const cleanSource = sourceText.toLowerCase().replace(/\s+/g, " ").trim();
  if (cleanSource.includes(cleanSnippet)) return true;

  // Allow slight punctuation differences via alphanumeric token overlap
  const tokens = cleanSnippet
    .split(/[^a-z0-9+#.]+/)
    .filter((t) => t.length >= 2);
  if (tokens.length === 0) return false;
  const matched = tokens.filter((t) => cleanSource.includes(t)).length;
  return matched / tokens.length >= 0.8;
}
