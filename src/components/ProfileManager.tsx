"use client";

import Link from "next/link";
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

  async function persistCoursesAndProjects(
    nextCourses: StudentCourse[],
    nextProjects: StudentProject[],
    okText: string
  ) {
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
          courses: nextCourses,
          projects: nextProjects,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ ok: false, text: data.error || "Could not save profile." });
        return false;
      }
      setNotice({ ok: true, text: okText });
      router.refresh();
      return true;
    } catch {
      setNotice({ ok: false, text: "Network error. Could not save profile." });
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function saveProfile() {
    await persistCoursesAndProjects(courses, projects, "Profile saved.");
  }

  async function addCourse() {
    if (!cCode.trim() || !cTitle.trim()) return;
    const nextCourses = [
      ...courses,
      {
        id: `crs-tmp-${Date.now()}`,
        code: cCode.trim(),
        title: cTitle.trim(),
        gradeOrStatus: cGrade.trim() || "Completed",
        completedTerm: cTerm.trim() || "Current",
      },
    ];
    setCourses(nextCourses);
    setCCode("");
    setCTitle("");
    await persistCoursesAndProjects(nextCourses, projects, "Course added and saved.");
  }

  async function removeCourse(id: string) {
    const nextCourses = courses.filter((x) => x.id !== id);
    setCourses(nextCourses);
    await persistCoursesAndProjects(nextCourses, projects, "Course removed.");
  }

  async function addProject() {
    if (!pTitle.trim() || !pDesc.trim()) return;
    const nextProjects = [
      ...projects,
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
    ];
    setProjects(nextProjects);
    setPTitle("");
    setPDesc("");
    setPStack("");
    setPUrl("");
    await persistCoursesAndProjects(courses, nextProjects, "Project added and saved.");
  }

  async function removeProject(id: string) {
    const nextProjects = projects.filter((x) => x.id !== id);
    setProjects(nextProjects);
    await persistCoursesAndProjects(courses, nextProjects, "Project removed.");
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
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[#111338]">
            Profile and resume
          </h1>
          <p className="text-lg font-medium text-[#4b5270]">
            {user.fullName}
            {user.registerNo ? `, ${user.registerNo}` : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={saveProfile}
          disabled={saving}
          className="rounded-full bg-[#4f2cc9] px-6 py-2.5 text-[15px] font-bold text-white hover:bg-[#3c1ea8] active:translate-y-px disabled:opacity-60 transition-colors duration-150"
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
      </div>

      {notice && (
        <div
          role={notice.ok ? "status" : "alert"}
          className={`rounded-2xl px-5 py-3.5 text-[15px] font-semibold ${
            notice.ok
              ? "bg-[#dcfce7] text-[#065f46]"
              : "bg-[#ffe4e6] text-[#9f1239]"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Resume Upload & Extraction */}
      <section className="bento-card p-7 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-bold text-[#111338]">
            Extract skills from resume
          </h2>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              aiConfigured
                ? "bg-[#e0f2fe] text-[#075985]"
                : "bg-[#f1effa] text-[#4b5270]"
            }`}
          >
            {aiConfigured ? "Gemini API connected" : "Keyword helper active"}
          </span>
        </div>

        <form onSubmit={handleResumeUpload} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[15px] font-semibold text-[#111338] mb-2">
                Upload PDF or text file (max 5 MB)
              </label>
              <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#c7bded] bg-[#f7f5fe] p-7 text-center cursor-pointer hover:border-[#4f2cc9] hover:bg-[#f0ecfe] transition-colors duration-150">
                <span className="h-12 w-12 rounded-2xl bg-[#e6e0ff] flex items-center justify-center mb-3">
                  <Upload className="h-6 w-6 text-[#4f2cc9]" aria-hidden="true" />
                </span>
                <span className="font-display text-base font-bold text-[#111338]">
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
                className="block text-[15px] font-semibold text-[#111338] mb-2"
              >
                Or paste synthetic resume text directly
              </label>
              <textarea
                id="paste-resume"
                rows={4}
                placeholder="Paste demo resume text with no real personal details"
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                className="w-full rounded-2xl border border-[#cfc8ee] bg-[#faf9ff] px-4 py-3 text-base focus:bg-white"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={uploading}
              className="rounded-full bg-[#111338] px-6 py-2.5 text-[15px] font-bold text-white hover:bg-[#23265e] disabled:opacity-60 transition-colors duration-150"
            >
              {uploading ? "Extracting..." : "Redact & Extract Suggestions"}
            </button>
          </div>
        </form>

        {extractResult && (
          <div className="rounded-2xl bg-[#e6e0ff] p-5 space-y-2.5 text-[15px] text-[#111338]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="font-bold text-[#3b20a0]">{extractResult.message}</div>
              <Link
                href="/approvals"
                className="rounded-full bg-[#4f2cc9] px-4 py-1.5 text-sm font-bold text-white hover:bg-[#3c1ea8] shrink-0"
              >
                Open Review queue
              </Link>
            </div>
            {extractResult.redaction && (
              <div className="text-[#3b2e6a] font-medium">
                PII removed before extraction: {extractResult.redaction.totalRemoved} item(s).
              </div>
            )}
            {extractResult.injectionSignals &&
              extractResult.injectionSignals.length > 0 && (
                <div
                  role="alert"
                  className="rounded-xl bg-[#fef3c7] px-4 py-2.5 text-[#78350f] font-semibold"
                >
                  Prompt-injection patterns detected: {extractResult.injectionSignals.join(", ")}.
                </div>
              )}
          </div>
        )}

        {resumes.length > 0 && (
          <ul className="space-y-2 pt-2">
            {resumes.map((r) => (
              <li
                key={r.id}
                className="rounded-2xl bg-[#f7f5fe] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[15px]"
              >
                <span className="font-bold text-[#111338]">
                  {r.originalFilename}
                </span>
                <span className="text-sm font-medium text-[#4b5270] tabular-nums">
                  {r.redactionSummary.totalRemoved} PII redacted, {formatDateTime(r.uploadedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Academic summary */}
      <section className="bento-card p-7 sm:p-8 space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#111338]">
          Academic details
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="prof-headline" className="block text-[15px] font-semibold text-[#111338] mb-1">
              Headline
            </label>
            <input
              id="prof-headline"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3.5 py-2.5 text-base focus:bg-white"
            />
          </div>
          <div>
            <label htmlFor="prof-branch" className="block text-[15px] font-semibold text-[#111338] mb-1">
              Branch
            </label>
            <input
              id="prof-branch"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3.5 py-2.5 text-base focus:bg-white"
            />
          </div>
          <div>
            <label htmlFor="prof-year" className="block text-[15px] font-semibold text-[#111338] mb-1">
              Year
            </label>
            <input
              id="prof-year"
              type="number"
              min={1}
              max={5}
              value={yearOfStudy}
              onChange={(e) => setYearOfStudy(Number(e.target.value))}
              className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3.5 py-2.5 text-base tabular-nums focus:bg-white"
            />
          </div>
        </div>
        <div>
          <label htmlFor="prof-bio" className="block text-[15px] font-semibold text-[#111338] mb-1">
            Bio
          </label>
          <textarea
            id="prof-bio"
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3.5 py-2.5 text-base focus:bg-white"
          />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
        <section className="bento-card p-7 space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#111338]">Courses</h2>
          <ul className="space-y-2.5">
            {courses.map((c) => (
              <li
                key={c.id}
                className="rounded-2xl bg-[#f7f5fe] px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-base font-bold text-[#111338]">
                    {c.code} {c.title}
                  </div>
                  <div className="text-sm font-medium text-[#4b5270]">
                    Grade {c.gradeOrStatus}, {c.completedTerm}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeCourse(c.id)}
                  className="rounded-full p-2 text-[#4b5270] bg-white hover:bg-[#ffe4e6] hover:text-[#e11d48]"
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
              className="rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3 py-2 text-[15px] focus:bg-white"
            />
            <input
              aria-label="Course title"
              placeholder="Course title"
              value={cTitle}
              onChange={(e) => setCTitle(e.target.value)}
              className="rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3 py-2 text-[15px] focus:bg-white"
            />
            <input
              aria-label="Grade or status"
              placeholder="Grade"
              value={cGrade}
              onChange={(e) => setCGrade(e.target.value)}
              className="rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3 py-2 text-[15px] focus:bg-white"
            />
            <input
              aria-label="Term"
              placeholder="Term (Sem 6)"
              value={cTerm}
              onChange={(e) => setCTerm(e.target.value)}
              className="rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3 py-2 text-[15px] focus:bg-white"
            />
          </div>
          <button
            type="button"
            onClick={addCourse}
            className="rounded-full bg-[#efeafd] px-5 py-2 text-[15px] font-bold text-[#3b20a0] hover:bg-[#e1d8fb] transition-colors duration-150"
          >
            Add course
          </button>
        </section>

        <section className="bento-card p-7 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-bold text-[#111338]">Projects</h2>
            <button
              type="button"
              disabled={uploading || projects.length === 0}
              onClick={extractFromProjects}
              className="rounded-full bg-[#e0f2fe] px-4 py-1.5 text-sm font-bold text-[#075985] hover:bg-[#cae8fd] disabled:opacity-50"
            >
              Extract skills
            </button>
          </div>
          <ul className="space-y-2.5">
            {projects.map((p) => (
              <li
                key={p.id}
                className="rounded-2xl bg-[#f7f5fe] px-4 py-3 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-base font-bold text-[#111338]">
                    {p.title}
                  </div>
                  <div className="text-[15px] text-[#4b5270]">
                    {p.description}
                  </div>
                  <div className="text-sm font-semibold text-[#4f2cc9]">
                    {p.techStack.join(", ")}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeProject(p.id)}
                  className="rounded-full p-2 text-[#4b5270] bg-white hover:bg-[#ffe4e6] hover:text-[#e11d48]"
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
              className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3 py-2 text-[15px] focus:bg-white"
            />
            <textarea
              aria-label="Project description"
              rows={2}
              placeholder="What you built"
              value={pDesc}
              onChange={(e) => setPDesc(e.target.value)}
              className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3 py-2 text-[15px] focus:bg-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                aria-label="Tech stack"
                placeholder="React, SQL, Git"
                value={pStack}
                onChange={(e) => setPStack(e.target.value)}
                className="rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3 py-2 text-[15px] focus:bg-white"
              />
              <input
                aria-label="Project link"
                type="url"
                placeholder="https://github.com/..."
                value={pUrl}
                onChange={(e) => setPUrl(e.target.value)}
                className="rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3 py-2 text-[15px] focus:bg-white"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={addProject}
            className="rounded-full bg-[#efeafd] px-5 py-2 text-[15px] font-bold text-[#3b20a0] hover:bg-[#e1d8fb] transition-colors duration-150"
          >
            Add project
          </button>
        </section>
      </div>
    </div>
  );
}
