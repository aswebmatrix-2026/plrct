// components/AcademicQuickLinks.jsx
// Server component: internal-link block (with public/images pictures) dropped into
// program and department pages. Deep-links into the filtered syllabus page.
import Link from "next/link";
import Image from "next/image";
import "./AcademicQuickLinks.css";

export default function AcademicQuickLinks({ title = "Syllabus, datesheet & resources", program, department, image = "/images/lab.webp" }) {
  const q = new URLSearchParams();
  if (program) q.set("program", program);
  if (department) q.set("department", department);
  const syllabusHref = `/academics/resources/syllabus${q.toString() ? `?${q}` : ""}#syllabus-search`;

  const links = [
    { href: syllabusHref, label: "Download Syllabus", text: "Semester-wise syllabus PDFs" },
    { href: "/datesheet", label: "Exam Datesheet", text: "Latest examination datesheets" },
    { href: "/examination-cell", label: "Examination Cell", text: "Forms, results & re-evaluation" },
    { href: "/curriculum", label: "Curriculum", text: "Outcome-based curriculum" },
    { href: "/academic-calendar", label: "Academic Calendar", text: "Semester dates & holidays" },
    { href: "/notice-board", label: "Notice Board", text: "Official notices & circulars" },
  ];

  return (
    <section className="aql" aria-label={title} data-gsap="fade-up">
      <div className="aql__inner">
        <div className="aql__media">
          <Image src={image} alt="" fill sizes="(max-width: 800px) 100vw, 360px" />
        </div>
        <div className="aql__content">
          <h2>{title}</h2>
          <ul className="aql__grid">
            {links.map((l) => (
              <li key={l.label}>
                <Link href={l.href}>
                  <strong>{l.label}</strong>
                  <span>{l.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
