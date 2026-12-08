"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PROGRAM_OPTIONS, PROGRAM_SHORT_LABELS, formatFileSize } from "@/constants/syllabus";
import { initAnimations } from "@/lib/gsapClient";

const EXAM_TYPES = [
  "End Semester",
  "Mid Semester",
  "Internal / Sessional",
  "Practical / Viva",
  "Re-appear / Backlog",
];

function fmtDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default function DatesheetList({ initialItems = [] }) {
  const [items, setItems] = useState(initialItems);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [program, setProgram] = useState("all");
  const [examType, setExamType] = useState("all");
  const [search, setSearch] = useState("");
  const listRef = useRef(null);

  // Server render may have failed (DB hiccup) — retry once from the browser.
  useEffect(() => {
    if (initialItems.length) return;
    let alive = true;
    setLoading(true);
    fetch("/api/datesheets", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (!alive) return;
        if (j.success) setItems(j.data || []);
        else setError(j.message || "Unable to load datesheets.");
      })
      .catch(() => alive && setError("Unable to load datesheets. Please try again."))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter(
      (d) =>
        (program === "all" || d.program === program) &&
        (examType === "all" || d.examType === examType) &&
        (!q || `${d.title} ${d.session} ${d.examType} ${d.program}`.toLowerCase().includes(q))
    );
  }, [items, program, examType, search]);

  useEffect(() => {
    if (!listRef.current) return undefined;
    return initAnimations(listRef.current);
  }, [filtered]);

  const hasFilters = program !== "all" || examType !== "all" || search;

  return (
    <section className="ds-list-section" id="datesheets" aria-label="Datesheets">
      <div className="ds-filters">
        <input
          type="search"
          placeholder="Search datesheet..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search datesheets"
        />
        <select value={program} onChange={(e) => setProgram(e.target.value)} aria-label="Filter by program">
          <option value="all">All Programs</option>
          {PROGRAM_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select value={examType} onChange={(e) => setExamType(e.target.value)} aria-label="Filter by exam type">
          <option value="all">All Exam Types</option>
          {EXAM_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        {hasFilters && (
          <button type="button" className="ds-btn ds-btn--small" onClick={() => { setProgram("all"); setExamType("all"); setSearch(""); }}>
            Clear
          </button>
        )}
      </div>

      {loading ? (
        <p className="ds-empty">Loading datesheets…</p>
      ) : error ? (
        <p className="ds-empty" role="alert">{error}</p>
      ) : filtered.length === 0 ? (
        <div className="ds-empty">
          <h3>{items.length ? "No datesheet matches your filters" : "No datesheet published yet"}</h3>
          <p>{items.length ? "Try clearing the filters." : "Please check back soon, or watch the notice board for updates."}</p>
        </div>
      ) : (
        <div className="ds-list" ref={listRef} data-gsap-stagger>
          {filtered.map((d) => {
            const range = [fmtDate(d.examStartDate), fmtDate(d.examEndDate)].filter(Boolean).join(" – ");
            return (
              <article className="ds-card" id={d._id} key={d._id} data-gsap-item>
                <div className="ds-card__top">
                  <span className="ds-badge">{PROGRAM_SHORT_LABELS[d.program] || d.program}</span>
                  <span className="ds-badge ds-badge--soft">{d.examType}</span>
                  {d.featured && <span className="ds-badge ds-badge--gold">Latest</span>}
                </div>
                <h3 className="ds-card__title">{d.title}</h3>
                <p className="ds-card__meta">
                  Session {d.session}
                  {d.semester ? ` · ${d.semester}` : ""}
                </p>
                {range && <p className="ds-card__meta">Exams: {range}</p>}
                {d.description && <p className="ds-card__desc">{d.description}</p>}
                <p className="ds-card__meta ds-card__meta--small">
                  Published {fmtDate(d.createdAt)}
                  {d.fileSize ? ` · PDF ${formatFileSize(d.fileSize)}` : ""}
                </p>
                <div className="ds-card__actions">
                  <a href={`/api/datesheets/${d._id}/file`} target="_blank" rel="noopener noreferrer" className="ds-btn ds-btn--primary">
                    View PDF
                  </a>
                  <a href={`/api/datesheets/${d._id}/file?download=1`} className="ds-btn ds-btn--outline">
                    Download
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
