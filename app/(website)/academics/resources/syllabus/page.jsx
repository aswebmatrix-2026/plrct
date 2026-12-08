// app/(website)/academics/resources/syllabus/page.jsx
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import SyllabusExplorer from "./SyllabusExplorer";
import dbConnect from "@/lib/mongodb";
import PlrctSyllabus from "@/models/PlrctSyllabus";
import Datesheet from "@/models/Datesheet";
import { SITE_URL, COLLEGE_NAME } from "@/constants/site";
import { PROGRAM_CARDS, DEPARTMENT_CARDS, RESOURCE_LINKS } from "@/constants/academicLinks";
import "./syllabus.css";

// Published syllabi change from the admin panel at any time — never serve a stale static copy.
export const dynamic = "force-dynamic";

const PAGE_URL = `${SITE_URL}/academics/resources/syllabus`;

export const metadata = {
  title: "Syllabus — B.Tech, Diploma & M.Tech Engineering | Pt. L.R. College of Technology",
  description:
    "Download the latest B.Tech, Diploma and M.Tech engineering syllabus from Pt. L.R. College of Technology, Faridabad. Semester-wise syllabus for CSE, EE, ME, CE, ECE, Applied Science and more.",
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: "Academic Syllabus — B.Tech, Diploma & M.Tech Engineering",
    description:
      "Explore and download semester-wise engineering syllabus for all Pt. L.R. College of Technology programs in Faridabad, Haryana.",
    url: PAGE_URL,
    siteName: COLLEGE_NAME,
    type: "website",
    images: [{ url: `${SITE_URL}/images/college.webp`, width: 1280, height: 636, alt: `${COLLEGE_NAME} campus` }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Academic Syllabus | Pt. L.R. College of Technology",
    description:
      "Download semester-wise B.Tech, Diploma and M.Tech engineering syllabus from Pt. L.R. College of Technology, Faridabad.",
  },
};

const FAQ_ITEMS = [
  {
    q: "Where can I find the Pt. L.R. College of Technology syllabus?",
    a: "The complete syllabus for all engineering programs is available on this page. Use the program cards or the search and filter tools to find the syllabus for your department and semester.",
  },
  {
    q: "How can I download the B.Tech syllabus?",
    a: "Select B.Tech Engineering from the program cards or filters, find your department and semester, then click \"Download\" on the syllabus card to save the PDF.",
  },
  {
    q: "Does Pt. L.R. College of Technology provide Diploma Engineering syllabus?",
    a: "Yes. Semester-wise Diploma Engineering syllabus for all diploma departments is available for viewing and download on this page.",
  },
  {
    q: "Does Pt. L.R. College of Technology offer M.Tech syllabus?",
    a: "Yes. Postgraduate M.Tech syllabus documents, including specialisations, are published here and can be filtered by department and semester.",
  },
  {
    q: "How can I view a syllabus PDF?",
    a: "Click \"View PDF\" on any syllabus card to open it in the built-in PDF viewer, where you can scroll and zoom without downloading first.",
  },
  {
    q: "Where can I find the exam datesheet?",
    a: "Published examination date sheets are available on the Datesheet page. Exam forms, results and re-evaluation notices are on the Examination Cell page.",
  },
];

async function loadData() {
  try {
    await dbConnect();
    const [syllabi, years, datesheets] = await Promise.all([
      PlrctSyllabus.find({ published: true }).sort({ createdAt: -1 }).lean(),
      PlrctSyllabus.distinct("academicYear", { published: true }),
      Datesheet.find({ published: true }).sort({ createdAt: -1 }).limit(3).lean(),
    ]);
    return {
      syllabi: JSON.parse(JSON.stringify(syllabi)),
      years: years.sort().reverse(),
      datesheets: JSON.parse(JSON.stringify(datesheets)),
    };
  } catch (error) {
    // The client explorer will retry via the API, so the page still renders.
    console.error("Syllabus page data load failed:", error);
    return { syllabi: [], years: [], datesheets: [] };
  }
}

function StructuredData() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Academics", item: `${SITE_URL}/academics` },
      { "@type": "ListItem", position: 3, name: "Syllabus", item: PAGE_URL },
    ],
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
    </>
  );
}

export default async function SyllabusPage() {
  const { syllabi, years, datesheets } = await loadData();

  return (
    <div className="syllabus-page">
      <StructuredData />

      <nav className="syllabus-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link> / <Link href="/academics">Academics</Link> /{" "}
        <span aria-current="page">Syllabus</span>
      </nav>

      {/* HERO */}
      <section className="syllabus-hero" data-gsap-hero>
        <div className="syllabus-hero__media" aria-hidden="true">
          <Image
            src="/images/college.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            className="syllabus-hero__bg"
          />
        </div>
        <div className="syllabus-hero__inner">
          <p className="syllabus-hero__eyebrow" data-gsap-hero-item>Academics · Resources</p>
          <h1 className="syllabus-hero__heading" data-gsap-hero-item>Academic Syllabus</h1>
          <p className="syllabus-hero__text" data-gsap-hero-item>
            Explore the latest syllabus and academic curriculum for B.Tech, Diploma and M.Tech
            engineering programs at {COLLEGE_NAME}, Faridabad.
          </p>
          <div className="syllabus-hero__actions" data-gsap-hero-item>
            <a href="#syllabus-search" className="syllabus-hero__cta">Explore Syllabus</a>
            <Link href="/datesheet" className="syllabus-hero__cta syllabus-hero__cta--ghost">Exam Datesheet</Link>
          </div>
        </div>
      </section>

      {/* PROGRAM CARDS (deep-link into the filters) */}
      <section className="syllabus-programs" aria-label="Select your program" data-gsap-stagger>
        {PROGRAM_CARDS.map((p) => (
          <article className="syllabus-program-card" key={p.slug} data-gsap-item>
            <div className="syllabus-program-card__img">
              <Image src={p.image} alt={p.imageAlt} fill sizes="(max-width: 800px) 100vw, 380px" />
            </div>
            <div className="syllabus-program-card__body">
              <h3>{p.title}</h3>
              <p>{p.text}</p>
              <div className="syllabus-program-card__links">
                <Link
                  href={`/academics/resources/syllabus?program=${p.slug}#syllabus-search`}
                  scroll
                  className="syllabus-program-card__btn"
                >
                  View Syllabus
                </Link>
                <Link href={p.pageHref} className="syllabus-program-card__more">{p.pageLabel} →</Link>
              </div>
            </div>
          </article>
        ))}
      </section>

      <Suspense fallback={<div className="syllabus-search-section" id="syllabus-search" />}>
        <SyllabusExplorer initialItems={syllabi} initialYears={years} />
      </Suspense>

      {/* LATEST DATESHEETS */}
      {datesheets.length > 0 && (
        <section className="syllabus-band" aria-label="Latest exam datesheets" data-gsap="fade-up">
          <div className="syllabus-band__head">
            <h2>Latest Exam Datesheets</h2>
            <Link href="/datesheet">View all datesheets →</Link>
          </div>
          <ul className="syllabus-band__list">
            {datesheets.map((d) => (
              <li key={d._id}>
                <Link href={`/datesheet#${d._id}`}>
                  <strong>{d.title}</strong>
                  <span>{d.examType} · {d.session}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* DEPARTMENTS */}
      <section className="syllabus-section" aria-label="Browse by department">
        <div className="syllabus-section__head" data-gsap="fade-up">
          <h2>Browse by Department</h2>
          <p>Jump straight to a department&apos;s syllabus, or read about the department itself.</p>
        </div>
        <div className="syllabus-dept-grid" data-gsap-stagger>
          {DEPARTMENT_CARDS.map((d) => (
            <article className="syllabus-dept-card" key={d.slug} data-gsap-item>
              <div className="syllabus-dept-card__img">
                <Image src={d.image} alt={`${d.title} department`} fill sizes="(max-width: 700px) 100vw, 360px" />
                <span className="syllabus-dept-card__tag">{d.short}</span>
              </div>
              <div className="syllabus-dept-card__body">
                <h3>{d.title}</h3>
                <div className="syllabus-dept-card__links">
                  <Link href={`/academics/resources/syllabus?department=${d.slug}#syllabus-search`}>Syllabus</Link>
                  <Link href={d.href}>Department page</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* RELATED RESOURCES */}
      <section className="syllabus-section syllabus-section--tint" aria-label="Related resources">
        <div className="syllabus-section__head" data-gsap="fade-up">
          <h2>Related Academic Resources</h2>
        </div>
        <div className="syllabus-res-grid" data-gsap-stagger>
          {RESOURCE_LINKS.map((r) => (
            <Link href={r.href} className="syllabus-res-card" key={r.href} data-gsap-item>
              <div className="syllabus-res-card__img">
                <Image src={r.image} alt="" fill sizes="(max-width: 700px) 100vw, 380px" />
              </div>
              <div className="syllabus-res-card__body">
                <h3>{r.title}</h3>
                <p>{r.text}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <p className="syllabus-geo-note">
        Students searching for B.Tech and Diploma Engineering syllabus in Faridabad and the Delhi NCR
        region — including nearby areas like Ballabgarh and Greater Faridabad — can access the latest
        academic documents through the {COLLEGE_NAME} syllabus portal. Need help? <Link href="/contact">Contact us</Link>.
      </p>

      <section className="syllabus-faq" aria-label="Frequently asked questions" data-gsap="fade-up">
        <h2>Frequently Asked Questions</h2>
        {FAQ_ITEMS.map((item) => (
          <details className="syllabus-faq-item" key={item.q}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
