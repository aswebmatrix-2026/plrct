"use client";

// app/(website)/academics/resources/syllabus/SyllabusExplorer.jsx
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  PROGRAM_OPTIONS,
  getDepartmentsForProgram,
  PROGRAM_SHORT_LABELS,
  DEPARTMENT_SHORT_LABELS,
  getSemestersForProgram,
  resolveProgram,
  resolveDepartment,
  resolveSemester,
  formatFileSize,
} from "@/constants/syllabus";
import { initAnimations } from "@/lib/gsapClient";

function CardSkeleton() {
  return (
    <div className="syllabus-skeleton-card">
      <div className="syllabus-skeleton-line" style={{ width: "40%" }} />
      <div className="syllabus-skeleton-line" style={{ width: "80%" }} />
      <div className="syllabus-skeleton-line" style={{ width: "60%" }} />
      <div className="syllabus-skeleton-line" style={{ width: "90%", height: 36 }} />
    </div>
  );
}

export default function SyllabusExplorer({ initialItems = [], initialYears = [] }) {
  const searchParams = useSearchParams();
  const urlKey = searchParams.toString();

  const [items, setItems] = useState(initialItems);
  const [years, setYears] = useState(initialYears);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [program, setProgram] = useState(() => resolveProgram(searchParams.get("program")));
  const [department, setDepartment] = useState(() => resolveDepartment(searchParams.get("department")));
  const [semester, setSemester] = useState(() => resolveSemester(searchParams.get("semester")));
  const [academicYear, setAcademicYear] = useState("all");

  const gridRef = useRef(null);
  const firstRun = useRef(true);
  const abortRef = useRef(null);

  // Deep links (?program=btech&department=cse) coming from other pages / program cards.
  useEffect(() => {
    setProgram(resolveProgram(searchParams.get("program")));
    setDepartment(resolveDepartment(searchParams.get("department")));
    setSemester(resolveSemester(searchParams.get("semester")));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlKey]);

  // Academic-year options are loaded independently of the active filters,
  // otherwise picking one year would remove every other year from the dropdown.
  useEffect(() => {
    if (years.length) return;
    let alive = true;
    fetch("/api/plrct-syllabus?meta=years", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => alive && j.success && setYears(j.data || []))
      .catch(() => {});
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const semesterOptions = useMemo(
    () => getSemestersForProgram(program === "all" ? "" : program),
    [program]
  );

  // A semester that doesn't exist for the chosen program must not stay selected.
  useEffect(() => {
    if (semester !== "all" && !semesterOptions.includes(semester)) setSemester("all");
  }, [semesterOptions, semester]);

  // Same for a department that doesn't belong to the chosen program.
  useEffect(() => {
    if (department !== "all" && !getDepartmentsForProgram(program).includes(department)) setDepartment("all");
  }, [program, department]);

  const fetchData = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      params.set("published", "true");
      if (search.trim()) params.set("search", search.trim());
      if (program !== "all") params.set("program", program);
      if (department !== "all") params.set("department", department);
      if (semester !== "all") params.set("semester", semester);
      if (academicYear !== "all") params.set("academicYear", academicYear);

      const res = await fetch(`/api/plrct-syllabus?${params.toString()}`, {
        cache: "no-store",
        signal: controller.signal,
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Unable to load syllabus.");
      setItems(json.data || []);
    } catch (err) {
      if (err.name === "AbortError") return;
      console.error("Failed to load syllabus list:", err);
      setError(err.message || "Unable to load syllabus. Please try again.");
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  }, [search, program, department, semester, academicYear]);

  const hasActiveFilters =
    !!search || program !== "all" || department !== "all" || semester !== "all" || academicYear !== "all";

  useEffect(() => {
    // Server already rendered the unfiltered list — don't refetch it on mount.
    if (firstRun.current) {
      firstRun.current = false;
      if (!hasActiveFilters) return undefined;
    }
    const handle = setTimeout(fetchData, 300);
    return () => clearTimeout(handle);
  }, [fetchData, hasActiveFilters]);

  // Animate cards each time a new result set is rendered.
  useEffect(() => {
    if (loading || !gridRef.current) return undefined;
    return initAnimations(gridRef.current);
  }, [items, loading]);

  function clearFilters() {
    setSearch("");
    setProgram("all");
    setDepartment("all");
    setSemester("all");
    setAcademicYear("all");
  }

  return (
    <section className="syllabus-search-section" id="syllabus-search" aria-label="Search syllabus">
      <div className="syllabus-search-head" data-gsap="fade-up">
        <h2>Find Your Syllabus</h2>
        <p>Search by title, or filter by program, department, semester and academic year.</p>
      </div>

      <input
        type="search"
        className="syllabus-search-bar"
        placeholder="Search syllabus..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        aria-label="Search syllabus by title, department or program"
      />

      <div className="syllabus-filters">
        <select value={program} onChange={(e) => setProgram(e.target.value)} aria-label="Filter by program">
          <option value="all">All Programs</option>
          {PROGRAM_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select value={department} onChange={(e) => setDepartment(e.target.value)} aria-label="Filter by department">
          <option value="all">All Departments</option>
          {getDepartmentsForProgram(program).map((d) => <option key={d} value={d}>{DEPARTMENT_SHORT_LABELS[d] || d}</option>)}
        </select>
        <select value={semester} onChange={(e) => setSemester(e.target.value)} aria-label="Filter by semester">
          <option value="all">All Semesters</option>
          {semesterOptions.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} aria-label="Filter by academic year">
          <option value="all">All Academic Years</option>
          {years.map((y) => <option key={`academic-year-${y}`} value={y}>{y}</option>)}
        </select>
        {hasActiveFilters && (
          <button type="button" className="syllabus-card__btn syllabus-card__btn--secondary" onClick={clearFilters}>
            Clear Filters
          </button>
        )}
      </div>

      <p className="syllabus-result-count" aria-live="polite">
        {loading ? "Loading syllabus…" : error ? "" : `${items.length} syllabus ${items.length === 1 ? "document" : "documents"} found`}
      </p>

      {loading ? (
        <div className="syllabus-grid">
          {[...Array(6)].map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : error ? (
        <div className="syllabus-empty" role="alert">
          <p>{error}</p>
          <button type="button" className="syllabus-empty__clear" onClick={fetchData}>Try Again</button>
        </div>
      ) : items.length === 0 ? (
        <div className="syllabus-empty">
          <p>
            {hasActiveFilters
              ? "No syllabus found for your selected filters."
              : "No syllabus available at the moment. Please check back soon."}
          </p>
          {hasActiveFilters && (
            <button type="button" className="syllabus-empty__clear" onClick={clearFilters}>Clear Filters</button>
          )}
          <p className="syllabus-empty__links">
            Also see the <Link href="/notice-board">Notice Board</Link> or{" "}
            <Link href="/contact">contact the college</Link> for help.
          </p>
        </div>
      ) : (
        <div className="syllabus-grid" ref={gridRef} data-gsap-stagger>
          {items.map((item) => (
            <article className="syllabus-card" key={item._id} data-gsap-item>
              <div className="syllabus-card__icon" aria-hidden="true">📄</div>
              <span className="syllabus-card__badge">{PROGRAM_SHORT_LABELS[item.program] || item.program}</span>
              <h3 className="syllabus-card__title">{item.title}</h3>
              <div className="syllabus-card__meta">{DEPARTMENT_SHORT_LABELS[item.department] || item.department} · {item.semester}</div>
              <div className="syllabus-card__meta">
                Academic Year: {item.academicYear}
                {item.fileSize ? ` · ${formatFileSize(item.fileSize)}` : ""}
              </div>
              {item.description && <p className="syllabus-card__desc">{item.description}</p>}
              <div className="syllabus-card__actions">
                <Link href={`/academics/resources/syllabus/${item._id}`} className="syllabus-card__btn syllabus-card__btn--primary">
                  View PDF
                </Link>
                <a href={`/api/plrct-syllabus/${item._id}/file?download=1`} className="syllabus-card__btn syllabus-card__btn--secondary">
                  Download
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
