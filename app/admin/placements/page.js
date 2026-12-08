"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import PlacementModal from "@/components/PlacementModal";
import "@/styles/admin-placements.css";

const EMPTY_DATA = { items: [], stats: {}, page: 1, pages: 1 };

export default function AdminPlacementsPage() {
  const [data, setData] = useState(EMPTY_DATA);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10", admin: "1" });
      if (q.trim()) params.set("q", q.trim());
      const res = await fetch(`/api/placements?${params.toString()}`, { cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || json.message || "Unable to load placement drives.");
      setData({
        ...EMPTY_DATA,
        ...json,
        items: Array.isArray(json.items) ? json.items : [],
        stats: json.stats || {},
      });
    } catch (error) {
      setLoadError(error.message || "Unable to load placement drives.");
    } finally {
      setLoading(false);
    }
  }, [page, q]);

  useEffect(() => { load(); }, [load]);

  async function runAction(id, method, body, successMessage) {
    setActionError("");
    try {
      const res = await fetch(`/api/placements/${id}`, {
        method,
        ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || json.message || "Action failed.");
      await load();
      return true;
    } catch (error) {
      setActionError(error.message || successMessage || "Action failed.");
      return false;
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this placement drive? This action cannot be undone.")) return;
    await runAction(id, "DELETE", null, "Delete failed.");
  }
  async function handleTogglePublish(id) {
    await runAction(id, "PATCH", { action: "toggle-publish" }, "Publish status could not be changed.");
  }
  async function handleDuplicate(id) {
    await runAction(id, "PATCH", { action: "duplicate" }, "Placement drive could not be duplicated.");
  }

  const stats = data.stats || {};
  const statCards = [
    ["Total Drives", stats.totalDrives],
    ["Active Drives", stats.activeDrives],
    ["Upcoming Drives", stats.upcomingDrives],
    ["Closed Drives", stats.closedDrives],
    ["Total Recruiters", stats.totalRecruiters],
    ["Students Placed", stats.totalStudentsPlaced],
  ];

  return (
    <main className="admin-placements">
      <header className="admin-placements__header">
        <div>
          <p className="admin-placements__eyebrow">Recruitment management</p>
          <h1>Placement Drives</h1>
          <p className="admin-placements__intro">Manage recruiter opportunities, publishing status and student placement activity.</p>
        </div>
        <button
          type="button"
          className="ap-button ap-button--primary ap-add-button"
          onClick={() => { setEditItem(null); setModalOpen(true); }}
        >
          <span aria-hidden="true">＋</span> Add Placement Drive
        </button>
      </header>

      <section className="ap-stats-grid" aria-label="Placement statistics">
        {statCards.map(([label, value]) => (
          <article className="ap-stat-card" key={label}>
            <span className="ap-stat-card__label">{label}</span>
            <strong className="ap-stat-card__value">{value ?? "—"}</strong>
          </article>
        ))}
      </section>

      <section className="ap-panel">
        <div className="ap-toolbar">
          <div>
            <h2>All Placement Drives</h2>
            <p>Search, review and manage published and draft opportunities.</p>
          </div>
          <label className="ap-search">
            <span className="ap-search__icon" aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Search company or role..."
              value={q}
              onChange={(event) => { setQ(event.target.value); setPage(1); }}
              aria-label="Search company or job role"
            />
          </label>
        </div>

        {actionError && <div className="ap-alert" role="alert">{actionError}</div>}
        {loadError && (
          <div className="ap-state ap-state--error" role="alert">
            <p>{loadError}</p>
            <button type="button" className="ap-button ap-button--secondary" onClick={load}>Try again</button>
          </div>
        )}

        {!loadError && loading && <div className="ap-state">Loading placement drives…</div>}
        {!loadError && !loading && (
          <>
            <div className="ap-table-scroll">
              <table className="ap-table">
                <thead>
                  <tr>
                    <th>Company</th><th>Job Role</th><th>Department</th><th>Package</th>
                    <th>Last Date</th><th>Status</th><th>Visibility</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((item) => (
                    <tr key={item._id}>
                      <td className="ap-company-cell">{item.companyName || "—"}</td>
                      <td>{item.jobRole || "—"}</td>
                      <td>{item.department || "—"}</td>
                      <td>{item.salaryPackage || "—"}</td>
                      <td>{item.lastDate ? new Date(item.lastDate).toLocaleDateString("en-IN") : "—"}</td>
                      <td><span className={`ap-badge ap-badge--${item.status || "unknown"}`}>{item.status || "Unknown"}</span></td>
                      <td><span className={`ap-badge ${item.published ? "ap-badge--published" : "ap-badge--draft"}`}>{item.published ? "Published" : "Draft"}</span></td>
                      <td>
                        <div className="ap-row-actions">
                          {item.slug ? <Link className="ap-action-link" href={`/placements/${encodeURIComponent(item.slug)}`} target="_blank" rel="noopener noreferrer">View</Link> : <span className="ap-action-link" aria-disabled="true">View</span>}
                          <button type="button" className="ap-action-link" onClick={() => { setEditItem(item); setModalOpen(true); }}>Edit</button>
                          <button type="button" className="ap-action-link" onClick={() => handleDuplicate(item._id)}>Duplicate</button>
                          <button type="button" className="ap-action-link" onClick={() => handleTogglePublish(item._id)}>{item.published ? "Unpublish" : "Publish"}</button>
                          <button type="button" className="ap-action-link ap-action-link--danger" onClick={() => handleDelete(item._id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {data.items.length === 0 && (
                    <tr><td className="ap-empty-cell" colSpan={8}>No placement drives found. Add a drive to get started.</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {data.pages > 1 && (
              <nav className="ap-pagination" aria-label="Placement pages">
                <button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</button>
                <span>Page {page} of {data.pages}</span>
                <button type="button" disabled={page >= data.pages} onClick={() => setPage((current) => current + 1)}>Next</button>
              </nav>
            )}
          </>
        )}
      </section>

      {modalOpen && (
        <PlacementModal
          initial={editItem}
          onClose={() => setModalOpen(false)}
          onSaved={() => { setModalOpen(false); load(); }}
        />
      )}
    </main>
  );
}
