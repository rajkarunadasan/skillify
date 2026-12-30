"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Save,
  BookOpen,
  FolderGit2,
  Upload,
  ShieldAlert,
  Sparkles,
  FileText,
} from "lucide-react";
import type {
  AppUser,
  ResumeRecord,
  StudentCourse,
  StudentProfile,
  StudentProject,
} from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

export function ProfileManager({
  user,
  initialProfile,
  resumes,
  aiConfigured,
}: {
  user: AppUser;
  initialProfile: StudentProfile | null;
  resumes: ResumeRecord[];
  aiConfigured: boolean;
}) {
  const router = useRouter();
  const [headline, setHeadline] = useState(initialProfile?.headline ?? "");
  const [branch, setBranch] = useState(initialProfile?.branch ?? "IT");
  const [yearOfStudy, setYearOfStudy] = useState(initialProfile?.yearOfStudy ?? 3);
  const [bio, setBio] = useState(initialProfile?.bio ?? "");
  const [courses, setCourses] = useState<StudentCourse[]>(initialProfile?.courses ?? []);
  const [projects, setProjects] = useState<StudentProject[]>(initialProfile?.projects ?? []);

  // New course/project forms
  const [cCode, setCCode] = useState("");
  const [cTitle, setCTitle] = useState("");
  const [cGrade, setCGrade] = useState("A");
  const [cTerm, setCTerm] = useState("Sem 5");

  const [pTitle, setPTitle] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pStack, setPStack] = useState("");
  const [pUrl, setPUrl] = useState("");

  // Resume upload & extraction
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [extractResult, setExtractResult] = useState<{
    message: string;
    redaction?: ResumeRecord["redactionSummary"];
    injectionSignals?: string[];
  } | null>(null);

  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  async function saveProfile() {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headline,
          branch,
          yearOfStudy,
          bio,
          courses,
          projects,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ ok: false, text: data.error || "Could not save profile." });
        return;
      }
      setNotice({ ok: true, text: "Profile saved successfully." });
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  function addCourse() {
    if (!cCode.trim() || !cTitle.trim()) return;
    setCourses((prev) => [
      ...prev,
      {
        id: `crs-tmp-${Date.now()}`,
        code: cCode.trim(),
        title: cTitle.trim(),
        gradeOrStatus: cGrade.trim() || "Completed",
        completedTerm: cTerm.trim() || "Current",
      },
    ]);
    setCCode("");
    setCTitle("");
  }

  function addProject() {
    if (!pTitle.trim() || !pDesc.trim()) return;
    setProjects((prev) => [
      ...prev,
      {
        id: `prj-tmp-${Date.now()}`,
        title: pTitle.trim(),
        description: pDesc.trim(),
        techStack: pStack
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        repoOrDemoUrl: pUrl.trim() || undefined,
      },
    ]);
    setPTitle("");
    setPDesc("");
    setPStack("");
    setPUrl("");
  }

  async function handleResumeUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedFile && pastedText.trim().length < 20) {
      setNotice({
        ok: false,
        text: "Choose a PDF/TXT file (max 5 MB) or paste at least 20 characters of resume text.",
      });
      return;
    }

    setUploading(true);
    setNotice(null);
    setExtractResult(null);
    try {
      const formData = new FormData();
      if (selectedFile) {
        formData.append("file", selectedFile);
      } else {
        formData.append("pastedText", pastedText.trim());
      }

      const res = await fetch("/api/resumes", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ ok: false, text: data.error || "Upload failed." });
        return;
      }

      setSelectedFile(null);
      setPastedText("");
      setExtractResult({
        message: `Queued ${data.suggestions?.length ?? 0} suggestion(s) from "${data.resume.originalFilename}" (${data.aiLabel}). Open Review Queue to approve, edit, or reject before counting.`,
        redaction: data.resume.redactionSummary,
        injectionSignals: data.injectionSignals,
      });
      router.refresh();
    } finally {
      setUploading(false);
    }
  }

  async function extractFromProjects() {
    const projectText = projects
      .map(
        (p) =>
          `Project: ${p.title}\nDescription: ${p.description}\nTech Stack: ${p.techStack.join(", ")}`
      )
      .concat(courses.map((c) => `Course: ${c.code} - ${c.title} (${c.gradeOrStatus})`))
      .join("\n\n");

    if (projectText.trim().length < 20) {
      setNotice({
        ok: false,
        text: "Add at least one course or project first before extracting.",
      });
      return;
    }

    setUploading(true);
    setNotice(null);
    setExtractResult(null);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerType: "resume",
          text: projectText,
          allowKeywordFallback: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ ok: false, text: data.error || "Extraction failed." });
        return;
      }
      setExtractResult({
        message: `Queued ${data.suggestions?.length ?? 0} suggestion(s) from your saved projects & courses (${data.aiLabel}). Review them in Review Queue.`,
        redaction: data.redactionSummary,
        injectionSignals: data.injectionSignals,
      });
      router.refresh();
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#132a25]">
            Profile & Resume Upload
          </h1>
          <p className="text-base text-[#3e4c59] mt-1">
            {user.fullName} · {user.department}
            {user.registerNo ? ` · ${user.registerNo}` : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={saveProfile}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#132a25] px-5 py-2.5 text-[15px] font-bold text-white hover:bg-[#1e4038] disabled:opacity-60"
        >
          <Save className="h-5 w-5" />
          {saving ? "Saving..." : "Save Profile Changes"}
        </button>
      </div>

      {notice && (
        <div
          role={notice.ok ? "status" : "alert"}
          className={`rounded-xl px-4 py-3 text-[15px] font-semibold border ${
            notice.ok
              ? "bg-emerald-50 text-emerald-950 border-emerald-300"
              : "bg-rose-50 text-rose-950 border-rose-300"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Basic Profile */}
      <section className="card p-6 space-y-4">
        <h2 className="text-xl font-bold text-[#132a25]">Academic Summary</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label htmlFor="prof-headline" className="block text-xs font-medium text-slate-600 mb-1">
              Headline
            </label>
            <input
              id="prof-headline"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. 3rd-year IT student aiming for Full-Stack roles"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="prof-branch" className="block text-xs font-medium text-slate-600 mb-1">
                Branch
              </label>
              <input
                id="prof-branch"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="prof-year" className="block text-xs font-medium text-slate-600 mb-1">
                Year
              </label>
              <input
                id="prof-year"
                type="number"
                min={1}
                max={5}
                value={yearOfStudy}
                onChange={(e) => setYearOfStudy(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>
        <div>
          <label htmlFor="prof-bio" className="block text-xs font-medium text-slate-600 mb-1">
            Short Bio (synthetic data only — do not enter sensitive personal details)
          </label>
          <textarea
            id="prof-bio"
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </section>

      {/* Courses & Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="rounded-xl bg-white p-5 ring-1 ring-slate-200 shadow-xs space-y-4">
          <h2 className="text-base font-semibold text-[#0f2942] flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-teal-600" />
            Courses ({courses.length})
          </h2>
          <ul className="space-y-2">
            {courses.map((c) => (
              <li
                key={c.id}
                className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm ring-1 ring-slate-200"
              >
                <div className="min-w-0">
                  <div className="font-medium text-[#0f2942] truncate">
                    {c.code} · {c.title}
                  </div>
                  <div className="text-xs text-slate-500">
                    {c.gradeOrStatus} · {c.completedTerm}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCourses((prev) => prev.filter((x) => x.id !== c.id))}
                  className="text-slate-400 hover:text-rose-700 p-1"
                  aria-label={`Remove ${c.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            <input
              placeholder="Code (e.g. IT304)"
              value={cCode}
              onChange={(e) => setCCode(e.target.value)}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <input
              placeholder="Title (e.g. Web Security)"
              value={cTitle}
              onChange={(e) => setCTitle(e.target.value)}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <input
              placeholder="Grade / Status"
              value={cGrade}
              onChange={(e) => setCGrade(e.target.value)}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <input
              placeholder="Term (e.g. Sem 6)"
              value={cTerm}
              onChange={(e) => setCTerm(e.target.value)}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            />
          </div>
          <button
            type="button"
            onClick={addCourse}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#0f2942] hover:bg-slate-200"
          >
            <Plus className="h-3.5 w-3.5" /> Add Course (remember to Save)
          </button>
        </section>

        <section className="rounded-xl bg-white p-5 ring-1 ring-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#0f2942] flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-teal-600" />
              Projects ({projects.length})
            </h2>
            <button
              type="button"
              disabled={uploading || projects.length === 0}
              onClick={extractFromProjects}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800 ring-1 ring-indigo-200 hover:bg-indigo-100 disabled:opacity-50"
            >
              <Sparkles className="h-3 w-3" /> Extract skills
            </button>
          </div>
          <ul className="space-y-2">
            {projects.map((p) => (
              <li
                key={p.id}
                className="flex items-start justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm ring-1 ring-slate-200"
              >
                <div className="min-w-0">
                  <div className="font-medium text-[#0f2942]">{p.title}</div>
                  <div className="text-xs text-slate-600">{p.description}</div>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {p.techStack.map((t) => (
                      <span
                        key={t}
                        className="rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-[#16202a] border border-[#d5cbbc]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setProjects((prev) => prev.filter((x) => x.id !== p.id))}
                  className="text-slate-400 hover:text-rose-700 p-1"
                  aria-label={`Remove ${p.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <input
              placeholder="Project title"
              value={pTitle}
              onChange={(e) => setPTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <textarea
              rows={2}
              placeholder="What you built and outcomes..."
              value={pDesc}
              onChange={(e) => setPDesc(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                placeholder="Tech stack (comma-separated)"
                value={pStack}
                onChange={(e) => setPStack(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <input
                type="url"
                placeholder="Demo/repo URL (optional)"
                value={pUrl}
                onChange={(e) => setPUrl(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={addProject}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#0f2942] hover:bg-slate-200"
          >
            <Plus className="h-3.5 w-3.5" /> Add Project (remember to Save)
          </button>
        </section>
      </div>

      {/* Secure Resume Upload & PII Redaction */}
      <section className="card p-6 space-y-5 border-t-4 border-t-blue-700">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#132a25] flex items-center gap-2">
              <Upload className="h-5 w-5 text-blue-700" />
              Resume Upload & Skill Extraction (PII-Redacted)
            </h2>
            <p className="text-[15px] text-[#3e4c59] mt-1">
              Accepts PDF (.pdf) or plain text (.txt, .md), max 5 MB. Names, emails, phones, and IDs are stripped before extraction.
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-sm font-bold border ${
              aiConfigured
                ? "bg-blue-50 text-blue-900 border-blue-300"
                : "bg-stone-100 text-stone-800 border-stone-300"
            }`}
          >
            {aiConfigured
              ? "Gemini API Configured"
              : "No Gemini Key — Keyword Helper + Manual"}
          </span>
        </div>

        <form onSubmit={handleResumeUpload} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center cursor-pointer hover:border-teal-500 transition">
              <FileText className="h-6 w-6 text-slate-400 mb-1.5" />
              <span className="text-xs font-semibold text-[#0f2942]">
                {selectedFile ? selectedFile.name : "Choose PDF or TXT/MD file"}
              </span>
              <span className="text-sm text-[#4b5563] mt-1">
                Max 5 MB · Validated by extension, MIME & magic bytes
              </span>
              <input
                type="file"
                accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown"
                className="sr-only"
                onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
              />
            </label>

            <div>
              <label htmlFor="paste-resume" className="block text-xs font-medium text-slate-600 mb-1">
                Or paste synthetic resume text directly
              </label>
            <textarea
              id="paste-resume"
              rows={5}
              placeholder="Paste demo resume text here (never include real student personal details)..."
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              className="w-full rounded-xl border border-[#cfc4b2] px-3.5 py-2.5 text-[15px]"
            />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-sm text-[#4b5563]">
              All extracted skills enter the Review Queue as pending suggestions — nothing counts until you approve it.
            </span>
            <button
              type="submit"
              disabled={uploading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" />
              {uploading ? "Scanning & Redacting..." : "Redact & Extract Suggestions"}
            </button>
          </div>
        </form>

        {extractResult && (
          <div className="rounded-lg bg-indigo-50 p-4 ring-1 ring-indigo-200 space-y-2 text-xs text-indigo-950">
            <div className="font-semibold">{extractResult.message}</div>
            {extractResult.redaction && (
              <div className="text-indigo-900">
                PII removed before extraction:{" "}
                <strong>{extractResult.redaction.totalRemoved}</strong> item(s) (
                {extractResult.redaction.namesRemoved} name,{" "}
                {extractResult.redaction.emailsRemoved} email,{" "}
                {extractResult.redaction.phonesRemoved} phone,{" "}
                {extractResult.redaction.registerNosRemoved} reg no,{" "}
                {extractResult.redaction.personalUrlsRemoved} profile URL,{" "}
                {extractResult.redaction.addressesRemoved} address).
              </div>
            )}
            {extractResult.injectionSignals && extractResult.injectionSignals.length > 0 && (
              <div className="flex items-center gap-1.5 rounded bg-amber-100 px-2.5 py-1.5 text-amber-900 font-medium">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                Prompt-injection patterns detected and isolated as untrusted data:{" "}
                {extractResult.injectionSignals.join(", ")}
              </div>
            )}
          </div>
        )}

        {resumes.length > 0 && (
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Uploaded Resumes ({resumes.length})
            </h3>
            <ul className="space-y-1.5">
              {resumes.map((r) => (
                <li
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs ring-1 ring-slate-200"
                >
                  <span className="font-medium text-[#0f2942]">
                    {r.originalFilename} ({(r.sizeBytes / 1024).toFixed(1)} KB)
                  </span>
                  <span className="text-slate-500">
                    {r.redactionSummary.totalRemoved} PII redacted · {formatDateTime(r.uploadedAt)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
