"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { PROGRAM_OPTIONS, PROGRAM_SHORT_LABELS } from "@/constants/syllabus";
import "@/app/admin/syllabus/admin-syllabus.css";

export default function AdminDatesheetPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [program, setProgram] = useState("all");
  const [status, setStatus] = useState("all");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (program !== "all") params.set("program", program);
      if (status !== "all") params.set("published", status === "published" ? "true" : "false");
      const res = await fetch(`/api/datesheets?${params}`, { cache: "no-store" });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || "Failed to load datesheets");
      setItems(json.data || []);
    } catch (e) {
      toast.error(e.message || "Failed to load datesheets");
    } finally {
      setLoading(false);
    }
  }, [search, program, status]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const stats = useMemo(
    () => ({
      total: items.length,
      published: items.filter((i) => i.published).length,
      draft: items.filter((i) => !i.published).length,
    }),
    [items]
  );

  async function togglePublished(item) {
    setBusyId(item._id);
    try {
      const fd = new FormData();
      fd.append("published", String(!item.published));
      const res = await fetch(`/api/datesheets/${item._id}`, { method: "PUT", body: fd });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || "Update failed");
      setItems((prev) => prev.map((i) => (i._id === item._id ? json.data : i)));
      toast.success(json.data.published ? "Datesheet published" : "Datesheet moved to draft");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusyId(null);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`)) return;
    setBusyId(item._id);
    try {
      const res = await fetch(`/api/datesheets/${item._id}`, { method: "DELETE" });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || "Delete failed");
      setItems((prev) => prev.filter((i) => i._id !== item._id));
      toast.success("Datesheet deleted");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusyId(null);
    }
  }

  const filtersOn = search || program !== "all" || status !== "all";

  return (
    <div className="syl-admin">
      <div className="syl-admin__header">
        <div>
          <h1 className="syl-admin__title">Datesheet Management</h1>
          <p className="syl-admin__subtitle">Upload exam datesheets (PDF). Published ones appear on the public Datesheet page.</p>
        </div>
        <Link href="/admin/datesheet/add" className="syl-admin__add-btn">+ Upload Datesheet</Link>
      </div>

      <div className="syl-admin__stats">
        <div className="syl-stat-card"><div className="syl-stat-card__value">{stats.total}</div><div className="syl-stat-card__label">Total</div></div>
        <div className="syl-stat-card"><div className="syl-stat-card__value">{stats.published}</div><div className="syl-stat-card__label">Published</div></div>
        <div className="syl-stat-card"><div className="syl-stat-card__value">{stats.draft}</div><div className="syl-stat-card__label">Draft</div></div>
      </div>

      <div className="syl-admin__toolbar">
        <input type="search" className="syl-admin__search" placeholder="Search by title, session or exam type..." value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search datesheets" />
        <div className="syl-admin__filters">
          <select value={program} onChange={(e) => setProgram(e.target.value)} aria-label="Filter by program">
            <option value="all">All Programs</option>
            {PROGRAM_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
          {filtersOn && (
            <button type="button" className="syl-icon-btn" onClick={() => { setSearch(""); setProgram("all"); setStatus("all"); }}>Clear Filters</button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="syl-admin__table-wrap"><div className="syl-admin__empty">Loading…</div></div>
      ) : items.length === 0 ? (
        <div className="syl-admin__empty">
          <p>{filtersOn ? "No datesheet matches your filters." : "No datesheet uploaded yet."}</p>
          {!filtersOn && <Link href="/admin/datesheet/add" className="syl-admin__add-btn">Upload the first datesheet</Link>}
        </div>
      ) : (
        <div className="syl-admin__table-wrap">
          <table className="syl-admin__table">
            <thead>
              <tr>
                <th>Title</th><th>Program</th><th>Exam Type</th><th>Session</th><th>Status</th><th>Uploaded</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  <td>
                    {item.title}
                    {item.featured && <span className="syl-badge syl-badge--featured" style={{ marginLeft: 8 }}>Latest</span>}
                  </td>
                  <td><span className="syl-badge syl-badge--program">{PROGRAM_SHORT_LABELS[item.program] || item.program}</span></td>
                  <td>{item.examType}{item.semester ? ` · ${item.semester}` : ""}</td>
                  <td>{item.session}</td>
                  <td><span className={`syl-badge ${item.published ? "syl-badge--published" : "syl-badge--draft"}`}>{item.published ? "Published" : "Draft"}</span></td>
                  <td>{new Date(item.createdAt).toLocaleDateString("en-IN")}</td>
                  <td>
                    <div className="syl-admin__actions">
                      <a className="syl-icon-btn" href={`/api/datesheets/${item._id}/file`} target="_blank" rel="noopener noreferrer">View</a>
                      <Link className="syl-icon-btn" href={`/admin/datesheet/edit/${item._id}`}>Edit</Link>
                      <button type="button" className="syl-icon-btn" disabled={busyId === item._id} onClick={() => togglePublished(item)}>
                        {item.published ? "Unpublish" : "Publish"}
                      </button>
                      <button type="button" className="syl-icon-btn" disabled={busyId === item._id} onClick={() => remove(item)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
