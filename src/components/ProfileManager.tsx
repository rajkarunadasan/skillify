"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Upload } from "lucide-react";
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

  const [cCode, setCCode] = useState("");
  const [cTitle, setCTitle] = useState("");
  const [cGrade, setCGrade] = useState("A");
  const [cTerm, setCTerm] = useState("Sem 5");

  const [pTitle, setPTitle] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pStack, setPStack] = useState("");
  const [pUrl, setPUrl] = useState("");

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
      setNotice({ ok: true, text: "Profile saved." });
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
        text: "Choose a PDF or text file under 5 MB, or paste at least 20 characters.",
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
        message: `Queued ${data.suggestions?.length ?? 0} suggestion(s) from "${data.resume.originalFilename}". Open Review to approve, edit, or reject each item.`,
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
        text: "Add at least one course or project before extracting skills.",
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
        message: `Queued ${data.suggestions?.length ?? 0} suggestion(s) from your courses and projects. Open Review to check them.`,
        redaction: data.redactionSummary,
        injectionSignals: data.injectionSignals,
      });
      router.refresh();
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-display text-4xl sm:text-5xl font-normal tracking-[-0.025em] text-[#0f1333]">
            Profile and resume
          </h1>
          <p className="text-lg text-[#475069]">
            {user.fullName}
            {user.registerNo ? `, ${user.registerNo}` : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={saveProfile}
          disabled={saving}
          className="rounded-lg bg-[#0f1333] px-5 py-2.5 text-[15px] font-medium text-white hover:bg-[#232852] disabled:opacity-60 transition-colors duration-150"
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
      </div>

      {notice && (
        <div
          role={notice.ok ? "status" : "alert"}
          className={`rounded-lg border px-4 py-3 text-[15px] ${
            notice.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-950"
              : "border-rose-200 bg-rose-50 text-rose-950"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Resume Upload & Extraction placed prominently */}
      <section className="rounded-2xl bg-white border border-[#e4e6ee] p-7 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-normal text-[#0f1333]">
            Extract skills from resume
          </h2>
          <span className="text-sm text-[#555e70]">
            {aiConfigured ? "Gemini API connected" : "Keyword helper active"}
          </span>
        </div>

        <form onSubmit={handleResumeUpload} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[15px] font-medium text-[#0f1333] mb-2">
                Upload PDF or text file (max 5 MB)
              </label>
              <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#c8cdd9] bg-[#f6f6f9] p-6 text-center cursor-pointer hover:border-[#4f2cc9] transition-colors duration-150">
                <Upload className="h-6 w-6 text-[#555e70] mb-2" aria-hidden="true" />
                <span className="text-base font-medium text-[#0f1333]">
                  {selectedFile ? selectedFile.name : "Choose file"}
                </span>
                <input
                  type="file"
                  accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown"
                  className="sr-only"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>

            <div>
              <label
                htmlFor="paste-resume"
                className="block text-[15px] font-medium text-[#0f1333] mb-2"
              >
                Or paste resume text
              </label>
              <textarea
                id="paste-resume"
                rows={4}
                placeholder="Paste demo resume text with no real personal details"
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                className="w-full rounded-lg border border-[#d1d5df] px-3.5 py-2.5 text-base"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={uploading}
              className="rounded-lg border border-[#0f1333] bg-white px-5 py-2.5 text-[15px] font-medium text-[#0f1333] hover:bg-[#f6f6f9] disabled:opacity-60 transition-colors duration-150"
            >
              {uploading ? "Extracting..." : "Redact & extract suggestions"}
            </button>
          </div>
        </form>

        {extractResult && (
          <div className="rounded-lg border border-[#c7d2fe] bg-[#f5f6ff] p-4 space-y-2 text-[15px] text-[#0f1333]">
            <div className="font-medium">{extractResult.message}</div>
            {extractResult.redaction && (
              <div className="text-[#475069]">
                PII removed before extraction: {extractResult.redaction.totalRemoved} item(s).
              </div>
            )}
            {extractResult.injectionSignals &&
              extractResult.injectionSignals.length > 0 && (
                <div
                  role="alert"
                  className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-amber-950 font-medium"
                >
                  Prompt-injection patterns detected: {extractResult.injectionSignals.join(", ")}.
                </div>
              )}
          </div>
        )}

        {resumes.length > 0 && (
          <ul className="divide-y divide-[#e4e6ed] pt-2">
            {resumes.map((r) => (
              <li
                key={r.id}
                className="py-3 flex flex-wrap items-center justify-between gap-2 text-[15px]"
              >
                <span className="font-medium text-[#0f1333]">
                  {r.originalFilename}
                </span>
                <span className="text-sm text-[#555e70] tabular-nums">
                  {r.redactionSummary.totalRemoved} PII redacted, {formatDateTime(r.uploadedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Academic summary */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-[#0f1333]">
          Academic details
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="prof-headline" className="block text-[15px] font-medium text-[#0f1333] mb-1">
              Headline
            </label>
            <input
              id="prof-headline"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full rounded-lg border border-[#d1d5df] px-3.5 py-2.5 text-base"
            />
          </div>
          <div>
            <label htmlFor="prof-branch" className="block text-[15px] font-medium text-[#0f1333] mb-1">
              Branch
            </label>
            <input
              id="prof-branch"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="w-full rounded-lg border border-[#d1d5df] px-3.5 py-2.5 text-base"
            />
          </div>
          <div>
            <label htmlFor="prof-year" className="block text-[15px] font-medium text-[#0f1333] mb-1">
              Year
            </label>
            <input
              id="prof-year"
              type="number"
              min={1}
              max={5}
              value={yearOfStudy}
              onChange={(e) => setYearOfStudy(Number(e.target.value))}
              className="w-full rounded-lg border border-[#d1d5df] px-3.5 py-2.5 text-base tabular-nums"
            />
          </div>
        </div>
        <div>
          <label htmlFor="prof-bio" className="block text-[15px] font-medium text-[#0f1333] mb-1">
            Bio
          </label>
          <textarea
            id="prof-bio"
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-lg border border-[#d1d5df] px-3.5 py-2.5 text-base"
          />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 border-t border-[#e4e6ed] pt-10">
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-[#0f1333]">Courses</h2>
          <ul className="divide-y divide-[#e4e6ed]">
            {courses.map((c) => (
              <li
                key={c.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-base font-medium text-[#0f1333]">
                    {c.code} {c.title}
                  </div>
                  <div className="text-sm text-[#555e70]">
                    Grade {c.gradeOrStatus}, {c.completedTerm}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCourses((prev) => prev.filter((x) => x.id !== c.id))}
                  className="text-[#555e70] hover:text-rose-700 p-2"
                  aria-label={`Remove ${c.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <input
              aria-label="Course code"
              placeholder="Code (IT304)"
              value={cCode}
              onChange={(e) => setCCode(e.target.value)}
              className="rounded-lg border border-[#d1d5df] px-3 py-2 text-[15px]"
            />
            <input
              aria-label="Course title"
              placeholder="Course title"
              value={cTitle}
              onChange={(e) => setCTitle(e.target.value)}
              className="rounded-lg border border-[#d1d5df] px-3 py-2 text-[15px]"
            />
            <input
              aria-label="Grade or status"
              placeholder="Grade"
              value={cGrade}
              onChange={(e) => setCGrade(e.target.value)}
              className="rounded-lg border border-[#d1d5df] px-3 py-2 text-[15px]"
            />
            <input
              aria-label="Term"
              placeholder="Term (Sem 6)"
              value={cTerm}
              onChange={(e) => setCTerm(e.target.value)}
              className="rounded-lg border border-[#d1d5df] px-3 py-2 text-[15px]"
            />
          </div>
          <button
            type="button"
            onClick={addCourse}
            className="rounded-lg border border-[#d1d5df] bg-white px-4 py-2 text-[15px] font-medium text-[#0f1333] hover:bg-[#f6f6f9]"
          >
            Add course
          </button>
        </section>

        <section className="space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-2xl font-semibold text-[#0f1333]">Projects</h2>
            <button
              type="button"
              disabled={uploading || projects.length === 0}
              onClick={extractFromProjects}
              className="text-[15px] font-medium text-[#4f2cc9] hover:underline disabled:opacity-50"
            >
              Extract skills
            </button>
          </div>
          <ul className="divide-y divide-[#e4e6ed]">
            {projects.map((p) => (
              <li
                key={p.id}
                className="py-3 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-base font-medium text-[#0f1333]">
                    {p.title}
                  </div>
                  <div className="text-[15px] text-[#475069]">
                    {p.description}
                  </div>
                  <div className="text-sm text-[#555e70]">
                    {p.techStack.join(", ")}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setProjects((prev) => prev.filter((x) => x.id !== p.id))}
                  className="text-[#555e70] hover:text-rose-700 p-2"
                  aria-label={`Remove ${p.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
          <div className="space-y-3 pt-2">
            <input
              aria-label="Project title"
              placeholder="Project title"
              value={pTitle}
              onChange={(e) => setPTitle(e.target.value)}
              className="w-full rounded-lg border border-[#d1d5df] px-3 py-2 text-[15px]"
            />
            <textarea
              aria-label="Project description"
              rows={2}
              placeholder="What you built"
              value={pDesc}
              onChange={(e) => setPDesc(e.target.value)}
              className="w-full rounded-lg border border-[#d1d5df] px-3 py-2 text-[15px]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                aria-label="Tech stack"
                placeholder="React, SQL, Git"
                value={pStack}
                onChange={(e) => setPStack(e.target.value)}
                className="rounded-lg border border-[#d1d5df] px-3 py-2 text-[15px]"
              />
              <input
                aria-label="Project link"
                type="url"
                placeholder="https://github.com/..."
                value={pUrl}
                onChange={(e) => setPUrl(e.target.value)}
                className="rounded-lg border border-[#d1d5df] px-3 py-2 text-[15px]"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={addProject}
            className="rounded-lg border border-[#d1d5df] bg-white px-4 py-2 text-[15px] font-medium text-[#0f1333] hover:bg-[#f6f6f9]"
          >
            Add project
          </button>
        </section>
      </div>
    </div>
  );
}
