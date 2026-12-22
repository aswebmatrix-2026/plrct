// app/(website)/datesheet/page.jsx
import Link from "next/link";
import Image from "next/image";
import DatesheetList from "./DatesheetList";
import dbConnect from "@/lib/mongodb";
import Datesheet from "@/models/Datesheet";
import { SITE_URL, COLLEGE_NAME } from "@/constants/site";
import { PROGRAM_CARDS, RESOURCE_LINKS } from "@/constants/academicLinks";
import "./datesheet.css";

export const dynamic = "force-dynamic";

const PAGE_URL = `${SITE_URL}/datesheet`;

export const metadata = {
  title: "Exam Datesheet | Pt. L.R. College of Technology, Faridabad",
  description:
    "Download the latest examination datesheets for B.Tech, Diploma, M.Tech, BBA and BCA programs at Pt. L.R. College of Technology, Faridabad.",
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: "Exam Datesheet | Pt. L.R. College of Technology",
    description: "Latest end-semester, mid-semester, practical and re-appear datesheets.",
    url: PAGE_URL,
    siteName: COLLEGE_NAME,
    type: "website",
  },
};

async function loadDatesheets() {
  try {
    await dbConnect();
    const docs = await Datesheet.find({ published: true })
      .sort({ featured: -1, createdAt: -1 })
      .limit(100)
      .lean();
    return JSON.parse(JSON.stringify(docs));
  } catch (error) {
    console.error("Datesheet page load failed:", error);
    return [];
  }
}

export default async function DatesheetPage() {
  const datesheets = await loadDatesheets();

  return (
    <div className="ds-page">
      <nav className="ds-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link> / <Link href="/academics">Academics</Link> /{" "}
        <span aria-current="page">Datesheet</span>
      </nav>

      <section className="ds-hero" data-gsap-hero>
        <div className="ds-hero__media" aria-hidden="true">
          <Image src="/images/student.webp" alt="" fill priority sizes="100vw" className="ds-hero__bg" />
        </div>
        <div className="ds-hero__inner">
          <p className="ds-hero__eyebrow" data-gsap-hero-item>Examination Cell</p>
          <h1 data-gsap-hero-item>Exam Datesheet</h1>
          <p className="ds-hero__text" data-gsap-hero-item>
            Download the official examination datesheets for every program. New datesheets appear
            here as soon as the college publishes them.
          </p>
          <div className="ds-hero__actions" data-gsap-hero-item>
            <a href="#datesheets" className="ds-btn ds-btn--light">View Datesheets</a>
            <Link href="/examination-cell" className="ds-btn ds-btn--ghost">Examination Cell</Link>
          </div>
        </div>
      </section>

      <DatesheetList initialItems={datesheets} />

      <section className="ds-section" aria-label="Preparing for exams">
        <div className="ds-section__head" data-gsap="fade-up">
          <h2>Preparing for exams?</h2>
          <p>Check your syllabus by program, then keep an eye on notices.</p>
        </div>
        <div className="ds-link-grid" data-gsap-stagger>
          {PROGRAM_CARDS.map((p) => (
            <Link
              key={p.slug}
              href={`/academics/resources/syllabus?program=${p.slug}#syllabus-search`}
              className="ds-link-card"
              data-gsap-item
            >
              <div className="ds-link-card__img">
                <Image src={p.image} alt={p.imageAlt} fill sizes="(max-width: 800px) 100vw, 380px" />
              </div>
              <div className="ds-link-card__body">
                <h3>{p.title} Syllabus</h3>
                <p>{p.text}</p>
              </div>
            </Link>
          ))}
        </div>
        <ul className="ds-chips" data-gsap="fade-up">
          {RESOURCE_LINKS.filter((r) => r.href !== "/datesheet").map((r) => (
            <li key={r.href}><Link href={r.href}>{r.title}</Link></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
