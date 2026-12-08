"use client";

// Shared add/edit form for datesheets (admin).
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { PROGRAM_OPTIONS, getSemestersForProgram, formatFileSize } from "@/constants/syllabus";
import "@/app/admin/syllabus/admin-syllabus-form.css";

export const EXAM_TYPES = [
  "End Semester",
  "Mid Semester",
  "Internal / Sessional",
  "Practical / Viva",
  "Re-appear / Backlog",
];

const toInputDate = (v) => {
  if (!v) return "";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
};

function sendWithProgress(method, url, formData, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) resolve(json);
        else reject(new Error(json.message || "Request failed"));
      } catch {
        reject(new Error("Unexpected server response"));
      }
    };
    xhr.onerror = () => reject(new Error("Network error while uploading"));
    xhr.send(formData);
  });
}

export default function DatesheetForm({ initial = null }) {
  const router = useRouter();
  const isEdit = !!initial?._id;
  const fileRef = useRef(null);

  const [title, setTitle] = useState(initial?.title || "");
  const [program, setProgram] = useState(initial?.program || "");
  const [semester, setSemester] = useState(initial?.semester || "");
  const [examType, setExamType] = useState(initial?.examType || "");
  const [session, setSession] = useState(initial?.session || "");
  const [start, setStart] = useState(toInputDate(initial?.examStartDate));
  const [end, setEnd] = useState(toInputDate(initial?.examEndDate));
  const [description, setDescription] = useState(initial?.description || "");
  const [featured, setFeatured] = useState(!!initial?.featured);
  // New datesheets go live immediately; admin can switch to Draft before saving.
  const [published, setPublished] = useState(isEdit ? !!initial.published : true);
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const semesterOptions = useMemo(() => (program ? getSemestersForProgram(program) : []), [program]);

  function pickFile(f) {
    if (!f) return;
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Only PDF files are allowed");
      return;
    }
    setFile(f);
  }

  function validate() {
    const e = {};
    if (!title.trim()) e.title = "Title is required";
    if (!program) e.program = "Program is required";
    if (!examType) e.examType = "Exam type is required";
    if (!session.trim()) e.session = "Session is required";
    if (start && end && new Date(end) < new Date(start)) e.end = "End date cannot be before start date";
    if (!isEdit && !file) e.file = "Please upload the datesheet PDF";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setProgress(0);
    try {
      const fd = new FormData();
      fd.append("title", title.trim());
      fd.append("program", program);
      fd.append("semester", semester);
      fd.append("examType", examType);
      fd.append("session", session.trim());
      fd.append("examStartDate", start);
      fd.append("examEndDate", end);
      fd.append("description", description.trim());
      fd.append("featured", String(featured));
      fd.append("published", String(published));
      if (file) fd.append("pdf", file);

      const json = await sendWithProgress(
        isEdit ? "PUT" : "POST",
        isEdit ? `/api/datesheets/${initial._id}` : "/api/datesheets",
        fd,
        setProgress
      );
      if (!json.success) throw new Error(json.message || "Failed to save datesheet");
      toast.success(isEdit ? "Datesheet updated" : published ? "Datesheet published" : "Datesheet saved as draft");
      router.push("/admin/datesheet");
      router.refresh();
    } catch (err) {
      toast.error(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const err = (k) => errors[k] && <span className="syl-field-error">{errors[k]}</span>;

  return (
    <div className="syl-form-page">
      <h1 className="syl-form-page__title">{isEdit ? "Edit Datesheet" : "Add New Datesheet"}</h1>
      <p className="syl-form-page__subtitle">
        Upload the examination datesheet PDF. It appears on the public Datesheet page as soon as it is published.
      </p>

      <form className="syl-form-card" onSubmit={onSubmit} noValidate>
        <div className="syl-form-grid">
          <div className="syl-field syl-form-grid--full">
            <label htmlFor="ds-title">Title <span className="required">*</span></label>
            <input id="ds-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="B.Tech End Semester Datesheet — December 2026" />
            {err("title")}
          </div>

          <div className="syl-field">
            <label htmlFor="ds-program">Program <span className="required">*</span></label>
            <select id="ds-program" value={program} onChange={(e) => { setProgram(e.target.value); setSemester(""); }}>
              <option value="">Select program</option>
              {PROGRAM_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
            {err("program")}
          </div>

          <div className="syl-field">
            <label htmlFor="ds-sem">Semester (optional)</label>
            <select id="ds-sem" value={semester} onChange={(e) => setSemester(e.target.value)} disabled={!program}>
              <option value="">{program ? "All semesters" : "Select program first"}</option>
              {semesterOptions.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="syl-field">
            <label htmlFor="ds-type">Exam Type <span className="required">*</span></label>
            <select id="ds-type" value={examType} onChange={(e) => setExamType(e.target.value)}>
              <option value="">Select exam type</option>
              {EXAM_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            {err("examType")}
          </div>

          <div className="syl-field">
            <label htmlFor="ds-session">Session <span className="required">*</span></label>
            <input id="ds-session" value={session} onChange={(e) => setSession(e.target.value)} placeholder="2026-2027" />
            {err("session")}
          </div>

          <div className="syl-field">
            <label htmlFor="ds-start">Exam Start Date</label>
            <input id="ds-start" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          </div>

          <div className="syl-field">
            <label htmlFor="ds-end">Exam End Date</label>
            <input id="ds-end" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
            {err("end")}
          </div>

          <div className="syl-field syl-form-grid--full">
            <label htmlFor="ds-desc">Description</label>
            <textarea id="ds-desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short note for students (optional)" />
          </div>

          <div className="syl-field syl-form-grid--full">
            <label>Datesheet PDF {!isEdit && <span className="required">*</span>}</label>
            <div
              className={`syl-upload ${dragging ? "syl-upload--dragging" : ""}`}
              onClick={() => fileRef.current?.click()}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); pickFile(e.dataTransfer.files?.[0]); }}
              role="button"
              tabIndex={0}
              aria-label="Upload datesheet PDF"
            >
              <p>Drag &amp; drop your PDF here, or click to browse</p>
              <p className="syl-upload__hint">{isEdit ? "Leave empty to keep the current PDF" : "PDF only"}</p>
              <input ref={fileRef} type="file" accept="application/pdf,.pdf" onChange={(e) => pickFile(e.target.files?.[0])} />
            </div>
            {err("file")}
            {file ? (
              <div className="syl-upload-file">
                <div>
                  <div className="syl-upload-file__name">{file.name}</div>
                  <div className="syl-upload-file__size">{formatFileSize(file.size)}</div>
                </div>
                <button type="button" className="syl-upload-file__remove" onClick={() => setFile(null)} disabled={submitting}>Remove</button>
              </div>
            ) : (
              isEdit && initial?.fileName && (
                <div className="syl-upload-file">
                  <div>
                    <div className="syl-upload-file__name">Current: {initial.fileName}</div>
                    <div className="syl-upload-file__size">
                      <a href={`/api/datesheets/${initial._id}/file`} target="_blank" rel="noopener noreferrer">Preview current PDF</a>
                    </div>
                  </div>
                </div>
              )
            )}
            {submitting && (
              <div className="syl-progress-bar"><div className="syl-progress-bar__fill" style={{ width: `${progress}%` }} /></div>
            )}
          </div>

          <div className="syl-field">
            <div className="syl-toggle-row">
              <button type="button" className="syl-toggle" role="switch" aria-checked={featured} aria-label="Toggle latest highlight" onClick={() => setFeatured((v) => !v)} />
              <span>{featured ? "Highlighted as Latest (shown first)" : "Normal order"}</span>
            </div>
          </div>
          <div className="syl-field">
            <div className="syl-toggle-row">
              <button type="button" className="syl-toggle" role="switch" aria-checked={published} aria-label="Toggle published" onClick={() => setPublished((v) => !v)} />
              <span>{published ? "Published (visible to students)" : "Draft (hidden)"}</span>
            </div>
          </div>
        </div>

        <div className="syl-form-actions">
          <button type="submit" className="syl-btn-primary" disabled={submitting}>
            {submitting ? `Uploading ${progress}%...` : isEdit ? "Save Changes" : published ? "Publish Datesheet" : "Save as Draft"}
          </button>
        </div>
      </form>
    </div>
  );
}
