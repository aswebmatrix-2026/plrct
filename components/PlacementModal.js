"use client";

import { useState } from "react";

const DEPARTMENTS = [
  "Computer Science Engineering", "Electrical Engineering", "Mechanical Engineering", "Civil Engineering",
  "Electronics & Communication Engineering", "Artificial Intelligence & Machine Learning", "Data Science", "Information Technology",
  "Computer Applications", "Management",
];
const PROGRAMS = ["B.Tech", "Diploma", "M.Tech", "BBA", "BCA"];

export default function PlacementModal({ initial, onClose, onSaved }) {
  const [form, setForm] = useState({
    companyName: initial?.companyName || "",
    jobRole: initial?.jobRole || "",
    department: initial?.department || DEPARTMENTS[0],
    program: initial?.program || PROGRAMS[0],
    eligibility: initial?.eligibility || "",
    minimumPercentage: initial?.minimumPercentage ?? "",
    salaryPackage: initial?.salaryPackage || "",
    jobType: initial?.jobType || "Full-time",
    location: initial?.location || "",
    lastDate: initial?.lastDate ? String(initial.lastDate).slice(0, 10) : "",
    driveDate: initial?.driveDate ? String(initial.driveDate).slice(0, 10) : "",
    driveTime: initial?.driveTime || "",
    description: initial?.description || "",
    selectionProcess: initial?.selectionProcess || "",
    documents: initial?.documents || "",
    applyLink: initial?.applyLink || "",
    featured: initial?.featured || false,
    status: initial?.status || "upcoming",
  });
  const [companyLogo, setCompanyLogo] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(publishStatus) {
    const formElement = document.getElementById("ap-placement-form");
    if (formElement && !formElement.reportValidity()) return;
    setSaving(true);
    setError("");
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => formData.append(key, String(value ?? "")));
      formData.set("published", publishStatus ? "true" : "false");
      if (companyLogo) formData.append("companyLogo", companyLogo);
      if (pdfFile) formData.append("pdfFile", pdfFile);

      const url = initial ? `/api/placements/${initial._id}` : "/api/placements";
      const method = initial ? "PUT" : "POST";
      const response = await fetch(url, { method, body: formData });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || result.message || "Unable to save placement drive.");
      onSaved();
    } catch (submitError) {
      setError(submitError.message || "Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="ap-modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onClose(); }}>
      <section className="ap-modal" role="dialog" aria-modal="true" aria-labelledby="ap-modal-title">
        <form id="ap-placement-form" className="ap-modal-form" onSubmit={(event) => { event.preventDefault(); submit(true); }}>
        <header className="ap-modal__header">
          <div>
            <p className="admin-placements__eyebrow">Recruitment management</p>
            <h2 id="ap-modal-title">{initial ? "Edit" : "Add"} Placement Drive</h2>
          </div>
          <button type="button" className="ap-modal__close" onClick={onClose} disabled={saving} aria-label="Close dialog">×</button>
        </header>

        <div className="ap-modal__body">
          {error && <div className="ap-alert" role="alert">{error}</div>}
          <div className="ap-form-grid">
            <label className="ap-field">
              <span>Company Name <b>*</b></span>
              <input value={form.companyName} onChange={(event) => update("companyName", event.target.value)} required />
            </label>
            <label className="ap-field">
              <span>Company Logo</span>
              <input type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" onChange={(event) => setCompanyLogo(event.target.files?.[0] || null)} />
            </label>
            <label className="ap-field">
              <span>Job Role <b>*</b></span>
              <input value={form.jobRole} onChange={(event) => update("jobRole", event.target.value)} required />
            </label>
            <label className="ap-field">
              <span>Department</span>
              <select value={form.department} onChange={(event) => update("department", event.target.value)}>
                {DEPARTMENTS.map((department) => <option key={department} value={department}>{department}</option>)}
              </select>
            </label>
            <label className="ap-field">
              <span>Program</span>
              <select value={form.program} onChange={(event) => update("program", event.target.value)}>
                {PROGRAMS.map((program) => <option key={program} value={program}>{program}</option>)}
              </select>
            </label>
            <label className="ap-field">
              <span>Eligibility</span>
              <input value={form.eligibility} onChange={(event) => update("eligibility", event.target.value)} />
            </label>
            <label className="ap-field">
              <span>Minimum % / CGPA</span>
              <input type="number" min="0" max="100" step="0.01" value={form.minimumPercentage} onChange={(event) => update("minimumPercentage", event.target.value)} />
            </label>
            <label className="ap-field">
              <span>Salary Package</span>
              <input value={form.salaryPackage} onChange={(event) => update("salaryPackage", event.target.value)} />
            </label>
            <label className="ap-field">
              <span>Employment Type</span>
              <select value={form.jobType} onChange={(event) => update("jobType", event.target.value)}>
                <option>Internship</option><option>Full-time</option><option>Internship + Full-time</option>
              </select>
            </label>
            <label className="ap-field">
              <span>Job Location</span>
              <input value={form.location} onChange={(event) => update("location", event.target.value)} />
            </label>
            <label className="ap-field">
              <span>Last Date <b>*</b></span>
              <input type="date" value={form.lastDate} onChange={(event) => update("lastDate", event.target.value)} required />
            </label>
            <label className="ap-field">
              <span>Drive Date</span>
              <input type="date" value={form.driveDate} onChange={(event) => update("driveDate", event.target.value)} />
            </label>
            <label className="ap-field">
              <span>Drive Time</span>
              <input value={form.driveTime} onChange={(event) => update("driveTime", event.target.value)} placeholder="e.g. 10:00 AM" />
            </label>
            <label className="ap-field">
              <span>Drive Status</span>
              <select value={form.status} onChange={(event) => update("status", event.target.value)}>
                <option value="upcoming">Upcoming</option><option value="active">Active</option><option value="closed">Closed</option>
              </select>
            </label>
            <label className="ap-field ap-field--full">
              <span>Description</span>
              <textarea rows={4} value={form.description} onChange={(event) => update("description", event.target.value)} />
            </label>
            <label className="ap-field ap-field--full">
              <span>Selection Process</span>
              <textarea rows={3} value={form.selectionProcess} onChange={(event) => update("selectionProcess", event.target.value)} />
            </label>
            <label className="ap-field ap-field--full">
              <span>Required Documents</span>
              <input value={form.documents} onChange={(event) => update("documents", event.target.value)} />
            </label>
            <label className="ap-field ap-field--full">
              <span>Application Link</span>
              <input type="url" value={form.applyLink} onChange={(event) => update("applyLink", event.target.value)} placeholder="https://" />
            </label>
            <label className="ap-field ap-field--full">
              <span>PDF Notification</span>
              <input type="file" accept="application/pdf,.pdf" onChange={(event) => setPdfFile(event.target.files?.[0] || null)} />
            </label>
            <label className="ap-checkbox-field ap-field--full">
              <input type="checkbox" checked={form.featured} onChange={(event) => update("featured", event.target.checked)} />
              <span>Feature this placement drive</span>
            </label>
          </div>
        </div>

        <footer className="ap-modal__footer">
          <button type="button" className="ap-button ap-button--secondary" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="button" className="ap-button ap-button--secondary" onClick={() => submit(false)} disabled={saving}>{saving ? "Saving…" : "Save Draft"}</button>
          <button type="submit" className="ap-button ap-button--primary" disabled={saving}>{saving ? "Saving…" : initial ? "Update Drive" : "Publish Drive"}</button>
        </footer>
        </form>
      </section>
    </div>
  );
}
