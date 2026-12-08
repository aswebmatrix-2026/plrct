// app/academics/resources/syllabus/[id]/page.jsx
import Link from "next/link";
import { notFound } from "next/navigation";
import mongoose from "mongoose";

import connectDB from "@/lib/mongodb";
import PlrctSyllabus from "@/models/PlrctSyllabus";
import { SITE_URL } from "@/constants/site";
import { PROGRAM_CARDS, DEPARTMENT_CARDS } from "@/constants/academicLinks";
import { PROGRAM_SHORT_LABELS, DEPARTMENT_SHORT_LABELS } from "@/constants/syllabus";
import "./syllabus-detail.css";

// Always read fresh data: an admin can unpublish/replace a PDF at any time.
export const dynamic = "force-dynamic";

async function getRelated(doc) {
  try {
    await connectDB();
    const rel = await PlrctSyllabus.find({
      published: true,
      _id: { $ne: doc._id },
      program: doc.program,
      department: doc.department,
    })
      .sort({ semester: 1 })
      .limit(6)
      .select("title semester academicYear")
      .lean();
    return JSON.parse(JSON.stringify(rel));
  } catch {
    return [];
  }
}

async function getSyllabus(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectDB();
  const doc = await PlrctSyllabus.findOne({ _id: id, published: true }).lean();
  if (!doc) return null;
  return JSON.parse(JSON.stringify(doc));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const doc = await getSyllabus(id);
  if (!doc) {
    return { title: "Syllabus Not Found | Pt. L.R. College of Technology" };
  }

  const pageUrl = `${SITE_URL}/academics/resources/syllabus/${doc._id}`;
  const description =
    doc.description?.trim() ||
    `${doc.title} — ${doc.department}, ${doc.semester}, Academic Year ${doc.academicYear}. View or download the official Pt. L.R. College of Technology syllabus PDF.`;

  return {
    title: `${doc.title} | Pt. L.R. College of Technology Syllabus`,
    description,
    alternates: { canonical: pageUrl },
    openGraph: {
      title: doc.title,
      description,
      url: pageUrl,
      type: "article",
    },
    twitter: {
      card: "summary",
      title: doc.title,
      description,
    },
  };
}

export default async function SyllabusDetailPage({ params }) {
  const { id } = await params;
  const doc = await getSyllabus(id);

  if (!doc) {
    notFound();
  }

  const related = await getRelated(doc);
  const fileUrl = `/api/plrct-syllabus/${doc._id}/file`;
  const programSlug = PROGRAM_CARDS.find((p) => p.title === doc.program)?.slug;
  const programPage = PROGRAM_CARDS.find((p) => p.title === doc.program)?.pageHref;
  const dept = DEPARTMENT_CARDS.find((d) => d.name === doc.department);

  return (
    <div className="syllabus-detail">
      <nav className="syllabus-detail__breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link> / <Link href="/academics">Academics</Link> /{" "}
        <Link href="/academics/resources/syllabus">Syllabus</Link> /{" "}
        <span aria-current="page">{doc.title}</span>
      </nav>

      <div className="syllabus-detail__header">
        <div>
          <h1 className="syllabus-detail__title">{doc.title}</h1>
          <div className="syllabus-detail__meta">
            <span className="syllabus-detail__badge">{doc.program}</span>
            <span className="syllabus-detail__badge">{doc.department}</span>
            <span className="syllabus-detail__badge">{doc.semester}</span>
            <span className="syllabus-detail__badge">{doc.academicYear}</span>
          </div>
        </div>
        <div className="syllabus-detail__actions">
          <a
            href={`${fileUrl}?download=1`}
            className="syllabus-detail__download"
            aria-label={`Download ${doc.title} PDF`}
          >
            Download PDF
          </a>
          <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="syllabus-detail__open">
            Open in new tab
          </a>
        </div>
      </div>

      <div className="syllabus-detail__viewer">
        {/* Native browser PDF viewer supports scroll + zoom without forcing a download */}
        <iframe src={fileUrl} title={`${doc.title} PDF viewer`} />
      </div>
      <p className="syllabus-detail__hint">
        PDF not showing on your phone? Use <a href={fileUrl} target="_blank" rel="noopener noreferrer">Open in new tab</a> or Download.
      </p>

      <section className="syllabus-detail__related" aria-label="Related links">
        {related.length > 0 && (
          <div>
            <h2>More {PROGRAM_SHORT_LABELS[doc.program] || doc.program} {DEPARTMENT_SHORT_LABELS[doc.department] || ""} syllabus</h2>
            <ul>
              {related.map((r) => (
                <li key={r._id}>
                  <Link href={`/academics/resources/syllabus/${r._id}`}>{r.title}</Link>
                  <span>{r.semester} · {r.academicYear}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div>
          <h2>Explore more</h2>
          <ul>
            {programSlug && (
              <li><Link href={`/academics/resources/syllabus?program=${programSlug}#syllabus-search`}>All {PROGRAM_SHORT_LABELS[doc.program]} syllabus</Link></li>
            )}
            {programPage && <li><Link href={programPage}>About {PROGRAM_SHORT_LABELS[doc.program]} program</Link></li>}
            {dept && <li><Link href={dept.href}>{dept.title} department</Link></li>}
            <li><Link href="/datesheet">Exam datesheet</Link></li>
            <li><Link href="/examination-cell">Examination cell</Link></li>
            <li><Link href="/academic-calendar">Academic calendar</Link></li>
          </ul>
        </div>
      </section>

      <Link href="/academics/resources/syllabus" className="syllabus-detail__back">
        ← Back to Syllabus
      </Link>
    </div>
  );
}