import AcademicQuickLinks from "@/components/AcademicQuickLinks";
import "./mtech.css";
import Image from "next/image";

// ============================================================================
// SEO METADATA — Next.js 15 App Router
// ============================================================================
export const metadata = {
  title: "M.Tech Engineering Faridabad | Pt. L.R. College of Technology AICTE Approved Postgraduate College",
  description:
    "Explore the AICTE-approved M.Tech programme at Pt. L.R. College of Technology, Faridabad, with specializations in Computer Science & Engineering, Civil Engineering (Structural) and Mechanical Engineering. Two-year postgraduate programme with 24 seats in each specialization.",
  alternates: {
    canonical: "https://ptlrct.com/academics/mtech",
  },
  openGraph: {
    title: "M.Tech – Master of Technology at Pt. L.R. College of Technology, Faridabad",
    description:
      "Two-year AICTE-approved M.Tech programme in CSE, Civil (Structural Engineering) and Mechanical Engineering at Pt. L.R. College of Technology, Faridabad.",
    url: "https://ptlrct.com/academics/mtech",
    siteName: "Pt. L.R. College of Technology (Pt. L.R. College of Technology)",
    images: [
      {
        url: "https://ptlrct.com/og/mtech-program.jpg",
        width: 1200,
        height: 630,
        alt: "M.Tech Engineering Program at Pt. L.R. College of Technology Faridabad",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "M.Tech – Master of Technology at Pt. L.R. College of Technology, Faridabad",
    description:
      "Two-year AICTE-approved M.Tech programme in CSE, Civil (Structural Engineering) and Mechanical Engineering at Pt. L.R. College of Technology, Faridabad.",
    images: ["https://ptlrct.com/og/mtech-program.jpg"],
  },
};

// ============================================================================
// STRUCTURED DATA (JSON-LD)
// ============================================================================
const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://ptlrct.com/" },
    { "@type": "ListItem", position: 2, name: "Academics", item: "https://ptlrct.com/academics" },
    { "@type": "ListItem", position: 3, name: "M.Tech", item: "https://ptlrct.com/academics/mtech" },
  ],
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Which M.Tech specializations are offered at Pt. L.R. College of Technology?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The M.Tech programme offers three specializations: Computer Science & Engineering (CSE), Civil Engineering (Structural Engineering), and Mechanical Engineering."
      }
    },
    {
      "@type": "Question",
      name: "What is the duration of the M.Tech programme?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The M.Tech programme is two years long and is divided into four semesters."
      }
    },
    {
      "@type": "Question",
      name: "Is the M.Tech programme AICTE approved?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The M.Tech programme is AICTE approved."
      }
    },
    {
      "@type": "Question",
      name: "How many seats are available in each M.Tech specialization?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The programme datasheet specifies 24 seats in each specialization."
      }
    },
    {
      "@type": "Question",
      name: "What is the eligibility for M.Tech in Computer Science & Engineering?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Candidates must have a B.Tech degree in Computer Science & Engineering (CSE) or Electronics & Communication Engineering (ECE), with a minimum of 50% marks."
      }
    },
    {
      "@type": "Question",
      name: "What is the eligibility for M.Tech in Civil Engineering (Structural Engineering)?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Candidates must have a B.Tech degree in Civil Engineering with a minimum of 50% marks."
      }
    },
    {
      "@type": "Question",
      name: "What is the eligibility for M.Tech in Mechanical Engineering?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Candidates must have a B.Tech degree in Mechanical Engineering with a minimum of 50% marks."
      }
    },
    {
      "@type": "Question",
      name: "What does the M.Tech programme focus on?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The programme develops advanced technical knowledge, research capabilities, analytical skills and professional expertise through specialized engineering concepts, practical applications, projects and research-oriented learning."
      }
    }
  ]
};

const eduOrgSchema = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: "Pt. L.R. College of Technology",
  alternateName: "Pt. L.R. College of Technology",
  url: "https://ptlrct.com",
  sameAs: ["https://ptlrct.com"],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Faridabad",
    addressRegion: "Haryana",
    addressCountry: "IN",
  },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "M.Tech Specializations",
    itemListElement: [
      "M.Tech Computer Science & Engineering",
      "M.Tech Civil Engineering (Structural Engineering)",
      "M.Tech Mechanical Engineering",
    ].map((name) => ({ "@type": "Course", name })),
  },
};

// ============================================================================
// SMALL COMPONENTS
// ============================================================================
function ImgPlaceholder({ label, ratio = "16/9" }) {
  return (
    <div className="img-placeholder" style={{ aspectRatio: ratio }} role="img" aria-label={label}>
      <span className="img-placeholder__corner img-placeholder__corner--tl" />
      <span className="img-placeholder__corner img-placeholder__corner--br" />
      <span className="img-placeholder__label">{label}</span>
    </div>
  );
}

function SpecRow({ k, v }) {
  return (
    <div className="spec-row">
      <span className="spec-row__key">{k}</span>
      <span className="spec-row__value">{v}</span>
    </div>
  );
}

// ============================================================================
// PAGE
// ============================================================================
export default function MTechPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eduOrgSchema) }}
      />

      <main className="mtech">
        {/* ---------------- HERO ---------------- */}
        <header className="mtech-hero">
          <div className="mtech-hero__grid" aria-hidden="true" />
          <div className="container mtech-hero__inner">
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <a href="/">Home</a>
              <span>/</span>
              <a href="/academics">Academics</a>
              <span>/</span>
              <span aria-current="page">M.Tech</span>
            </nav>

            <div className="mtech-hero__content">
              <div className="mtech-hero__text">
                <p className="eyebrow eyebrow--light">POSTGRADUATE · ENGINEERING</p>
                <h1>M.Tech – Master of Technology</h1>
                <p className="mtech-hero__lede" style={{color:"white"}}>
                  Build advanced technical knowledge, research capabilities and professional
                  expertise through a two-year postgraduate engineering programme. Choose from
                  Computer Science & Engineering, Civil Engineering (Structural) or Mechanical
                  Engineering at Pt. L.R. College of Technology, Faridabad.
                </p>
                <div className="mtech-hero__cta">
                  <a href="/Admission/admission-process" className="btn btn--primary">
                    Enquire Now
                  </a>
                </div>
              </div>

              <aside className="spec-panel" aria-label="M.Tech program specification">
                <p className="spec-panel__title">PROGRAM DATASHEET</p>
                <SpecRow k="Degree" v="Master of Technology (M.Tech)" />
                <SpecRow k="Duration" v="2 Years (4 Semesters)" />
                <SpecRow k="Approval" v="AICTE Approved" />
                <SpecRow k="Intake" v="24 Seats in Each Specialization" />
                <SpecRow k="Specializations" v="CSE, Civil (Structural Engineering) & Mechanical Engineering" />
                <SpecRow k="Eligibility – CSE" v="B.Tech in CSE / ECE with minimum 50% marks" />
                <SpecRow k="Eligibility – Civil" v="B.Tech in Civil Engineering with minimum 50% marks" />
                <SpecRow k="Eligibility – Mechanical" v="B.Tech in Mechanical Engineering with minimum 50% marks" />
                <SpecRow k="Location" v="Faridabad, Haryana (NCR)" />
              </aside>
            </div>
          </div>
        </header>

        {/* <div className="container">
          <ImgPlaceholder label="Pt. L.R. College of Technology Research Laboratory — M.Tech Engineering" ratio="21/9" />
        </div> */}

        {/* ---------------- OVERVIEW ---------------- */}
        <section className="section" aria-labelledby="overview-h">
          <div className="container">
            <p className="eyebrow">PROGRAM OVERVIEW</p>
            <h2 id="overview-h">About the M.Tech Programme</h2>
            <p>
              The Master of Technology (M.Tech) is a two-year postgraduate engineering programme
              designed to develop advanced technical knowledge, research capabilities, analytical
              skills and professional expertise. The programme focuses on specialized engineering
              concepts, practical applications, innovation and emerging technologies.
            </p>
            <p>
              The course prepares students for leadership roles in industry, research and
              development, higher education, consultancy and technical organizations. Students
              gain in-depth subject knowledge through advanced coursework, laboratory practices,
              projects and research-oriented learning.
            </p>
          </div>
        </section>

        {/* ---------------- WHY CHOOSE ---------------- */}
        <section className="section section--tint" aria-labelledby="why-h">
          <div className="container">
            <p className="eyebrow">WHY CHOOSE M.TECH AT Pt. L.R. College of Technology</p>
            <h2 id="why-h">A postgraduate program built around research, not repetition</h2>
            <div className="card-grid">
              {[
                {
                  t: "Advanced Technical Knowledge",
                  d: "Develop in-depth understanding of specialized engineering concepts and their practical applications."
                },
                {
                  t: "Three Engineering Specializations",
                  d: "Choose a focused postgraduate pathway in Computer Science & Engineering, Civil (Structural) Engineering or Mechanical Engineering."
                },
                {
                  t: "Research-Oriented Learning",
                  d: "Build analytical and research capabilities through advanced coursework, projects and research-oriented study."
                },
                {
                  t: "Practical Applications",
                  d: "Connect engineering principles with laboratory practices, technical problem-solving and real-world applications."
                },
                {
                  t: "Professional Development",
                  d: "Strengthen the technical expertise required for industry, consultancy, research and higher education."
                },
                {
                  t: "AICTE Approved Programme",
                  d: "Pursue a two-year postgraduate engineering programme with an intake of 24 seats in each specialization."
                },
              ].map((c) => (
                <div className="card" key={c.t}>
                  <h3>{c.t}</h3>
                  <p>{c.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- SPECIALIZATIONS ---------------- */}
        <section className="section" aria-labelledby="specializations-h">
          <div className="container">
            <p className="eyebrow">M.TECH SPECIALIZATIONS</p>
            <h2 id="specializations-h">Explore the M.Tech Specializations</h2>
            <div className="dept-grid">
              <article className="dept-card">
                <h3>1. M.Tech in Computer Science &amp; Engineering (CSE)</h3>
                <p>
                  The M.Tech in Computer Science &amp; Engineering is a postgraduate programme
                  designed to provide advanced knowledge of computing technologies, software
                  development, artificial intelligence and modern computing systems. It focuses
                  on developing expertise in advanced programming, data science, machine learning,
                  cloud computing, cybersecurity and research methodologies.
                </p>
                <h4>Key Areas of Study</h4>
                <ul>
                  <li>Artificial Intelligence and Machine Learning</li>
                  <li>Data Science and Big Data Analytics</li>
                  <li>Cloud Computing and Distributed Systems</li>
                  <li>Cybersecurity and Network Security</li>
                  <li>Advanced Algorithms and Data Structures</li>
                  <li>Database Management Systems</li>
                  <li>Software Engineering and Research</li>
                </ul>
                <h4>Career Opportunities</h4>
                <ul>
                  <li>Software Engineer</li>
                  <li>AI and Machine Learning Engineer</li>
                  <li>Data Scientist</li>
                  <li>Cybersecurity Specialist</li>
                  <li>Cloud Solutions Architect</li>
                  <li>Research Scientist</li>
                  <li>Assistant Professor / Lecturer</li>
                  <li>IT Project Manager</li>
                </ul>
                <p><strong>Eligibility:</strong> B.Tech in Computer Science &amp; Engineering (CSE)
                  or Electronics &amp; Communication Engineering (ECE) with a minimum of 50% marks.</p>
              </article>

              <article className="dept-card">
                <h3>2. M.Tech in Civil Engineering (Structural Engineering)</h3>
                <p>
                  The M.Tech in Civil Engineering (Structural Engineering) is a specialized
                  postgraduate programme focused on the advanced analysis, design and construction
                  of safe, durable and sustainable structures. The programme develops technical
                  expertise in structural mechanics, earthquake-resistant design, advanced
                  construction materials and modern structural design techniques.
                </p>
                <p>
                  Students gain knowledge of designing and analysing buildings, bridges, industrial
                  structures and other infrastructure projects using advanced engineering
                  principles and software tools.
                </p>
                <h4>Key Areas of Study</h4>
                <ul>
                  <li>Advanced Structural Analysis</li>
                  <li>Structural Design of RCC and Steel Structures</li>
                  <li>Earthquake-Resistant Design</li>
                  <li>Structural Dynamics</li>
                  <li>Finite Element Analysis</li>
                  <li>Advanced Concrete Technology</li>
                  <li>Bridge Engineering</li>
                  <li>Structural Health Monitoring</li>
                </ul>
                <h4>Career Opportunities</h4>
                <ul>
                  <li>Structural Design Engineer</li>
                  <li>Structural Consultant</li>
                  <li>Civil Project Engineer</li>
                  <li>Bridge Design Engineer</li>
                  <li>Construction Project Manager</li>
                  <li>Quality Control Engineer</li>
                  <li>Research and Development Engineer</li>
                  <li>Assistant Professor / Lecturer</li>
                </ul>
                <p><strong>Eligibility:</strong> B.Tech in Civil Engineering with a minimum of 50% marks.</p>
              </article>

              <article className="dept-card">
                <h3>3. M.Tech in Mechanical Engineering</h3>
                <p>
                  The M.Tech in Mechanical Engineering is a postgraduate programme designed to
                  enhance advanced technical knowledge and professional skills in mechanical
                  systems, manufacturing technologies, thermal engineering, machine design and
                  industrial automation.
                </p>
                <p>
                  The programme focuses on innovation, research, product development and modern
                  manufacturing practices. It prepares students to work with advanced machinery,
                  industrial systems, automation technologies and engineering design applications.
                </p>
                <h4>Key Areas of Study</h4>
                <ul>
                  <li>Advanced Machine Design</li>
                  <li>Thermal Engineering and Heat Transfer</li>
                  <li>Advanced Manufacturing Technology</li>
                  <li>Robotics and Industrial Automation</li>
                  <li>Computational Fluid Dynamics (CFD)</li>
                  <li>CAD/CAM and Product Design</li>
                  <li>Finite Element Analysis</li>
                  <li>Industrial Engineering and Optimization</li>
                </ul>
                <h4>Career Opportunities</h4>
                <ul>
                  <li>Mechanical Design Engineer</li>
                  <li>Production Engineer</li>
                  <li>Manufacturing Engineer</li>
                  <li>Quality Control Engineer</li>
                  <li>Thermal Engineer</li>
                  <li>Robotics and Automation Engineer</li>
                  <li>Research and Development Engineer</li>
                  <li>Assistant Professor / Lecturer</li>
                </ul>
                <p><strong>Eligibility:</strong> B.Tech in Mechanical Engineering with a minimum of 50% marks.</p>
              </article>
            </div>
          </div>
        </section>

        {/* ---------------- ADVANCED CURRICULUM & RESEARCH METHODOLOGY ---------------- */}
        <section className="section section--tint" aria-labelledby="curriculum-h">
          <div className="container two-col">
            <div>
              <p className="eyebrow">ADVANCED CURRICULUM</p>
              <h2 id="curriculum-h">Coursework built for depth, not breadth</h2>
              <p>
                The first two semesters of the M.Tech program cover advanced core subjects and
                electives within the chosen specialization, at a level well beyond undergraduate
                coursework. Seminars and technical presentations run alongside these subjects,
                giving students early practice in communicating research ideas before their
                dissertation begins in earnest.
              </p>
            </div>
            <div>
              <p className="eyebrow">RESEARCH METHODOLOGY</p>
              <h2>Learning how to do research, not just engineering</h2>
              <p>
                A dedicated research methodology course introduces literature review technique,
                experimental design, data analysis and academic writing, preparing students to
                plan and defend an original research proposal before they begin dissertation work
                in the third semester.
              </p>
            </div>
          </div>
        </section>

        {/* ---------------- THESIS & DISSERTATION ---------------- */}
        <section className="section" aria-labelledby="thesis-h">
          <div className="container">
            <p className="eyebrow">THESIS &amp; DISSERTATION</p>
            <h2 id="thesis-h">Two semesters, one substantial piece of research</h2>
            <p>
              Every M.Tech student at Pt. L.R. College of Technology completes a faculty-guided dissertation spanning the
              third and fourth semesters. The process begins with a formal proposal defense,
              proceeds through supervised experimentation or analysis, and concludes with a
              written dissertation and a final defense before an academic panel — the same
              structure used at established research universities, scaled appropriately for a
              two-year postgraduate program.
            </p>
          </div>
        </section>

        {/* ---------------- RESEARCH LABS & INNOVATION ---------------- */}
        <section className="section section--tint" aria-labelledby="labs-h">
          <div className="container">
            <p className="eyebrow">RESEARCH LABORATORIES &amp; INNOVATION</p>
            <h2 id="labs-h">Where M.Tech research actually happens</h2>
            <p>
              Pt. L.R. College of Technology's postgraduate research infrastructure includes specialization-specific
              research laboratories, an advanced computing lab for computational and data-driven
              research, and a dedicated innovation center where students can prototype ideas that
              extend beyond a single dissertation. Full laboratory details are available on the{" "}
              <a href="/laboratories">laboratories page</a> and the{" "}
              <a href="/academics">research page</a>.
            </p>
            {/* <div className="img-grid">
              <Image src="/images/Innovation_Center.webp"
              alt="Innovation Center"
              width={600}
              height={400}
              />
              
              <ImgPlaceholder label="Innovation Center" />
              <ImgPlaceholder label="Advanced Computing Lab" />
              <ImgPlaceholder label="Faculty Research in Progress" />
              <ImgPlaceholder label="Technical Seminar" />
              <ImgPlaceholder label="Industry Collaboration Session" />
            </div> */}
          </div>
        </section>

        {/* ---------------- INDUSTRY COLLABORATION & FACULTY RESEARCH ---------------- */}
        <section className="section" aria-labelledby="industry-h">
          <div className="container two-col">
            <div>
              <p className="eyebrow">INDUSTRY COLLABORATION</p>
              <h2 id="industry-h">Research questions with real-world relevance</h2>
              <p>
                Pt. L.R. College of Technology's proximity to the Faridabad-Ballabgarh industrial belt and the wider Delhi
                NCR technology and manufacturing ecosystem gives M.Tech students access to
                applied, industry-relevant research problems, and in some cases direct
                collaboration with employers on dissertation topics with practical outcomes.
              </p>
            </div>
            <div>
              <p className="eyebrow">FACULTY RESEARCH &amp; PUBLICATIONS</p>
              <h2>Learning research culture from active researchers</h2>
              <p>
                M.Tech students work alongside faculty who maintain their own research programs,
                gaining exposure to ongoing publication and conference activity and support in
                preparing their own dissertation findings for academic publication where the work
                merits it.
              </p>
            </div>
          </div>
        </section>

        {/* ---------------- CAREERS ---------------- */}
        <section className="section section--tint" aria-labelledby="career-h">
          <div className="container">
            <p className="eyebrow">CAREER OPPORTUNITIES</p>
            <h2 id="career-h">Where an M.Tech leads</h2>
            <div className="card-grid">
              {[
                {
                  t: "R&D Careers",
                  d: "Research and development roles in engineering, technology and manufacturing companies across Delhi NCR seeking postgraduate-trained talent.",
                },
                {
                  t: "PSU Opportunities",
                  d: "Public sector undertakings that recruit specifically for M.Tech-qualified engineers into technical and research-oriented positions.",
                },
                {
                  t: "Academic Careers",
                  d: "Teaching and lecturing positions at engineering colleges and polytechnics, often a direct next step after M.Tech.",
                },
                {
                  t: "Ph.D. Pathways",
                  d: "A dissertation-tested research foundation that prepares graduates well for doctoral admission at Pt. L.R. College of Technology or other research universities.",
                },
              ].map((c) => (
                <div className="card" key={c.t}>
                  <h3>{c.t}</h3>
                  <p>{c.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- PLACEMENT & RESEARCH SUPPORT / FACILITIES ---------------- */}
        <section className="section" aria-labelledby="support-h">
          <div className="container two-col">
            <div>
              <p className="eyebrow">PLACEMENT &amp; RESEARCH SUPPORT</p>
              <h2 id="support-h">Support that continues through both years</h2>
              <p>
                The Training and Placement Cell works with M.Tech students on R&amp;D-focused
                interview preparation and PSU recruitment processes, while faculty advisors
                continue mentoring dissertation work and, where appropriate, Ph.D. applications
                even after coursework is complete.
              </p>
            </div>
            <div>
              <p className="eyebrow">CAMPUS FACILITIES</p>
              <h2>Research life on the Pt. L.R. College of Technology campus</h2>
              <p>
                M.Tech students share full access to the campus library, research center and
                seminar halls used for technical presentations, alongside the specialized research
                laboratories attached to their discipline.
              </p>
            </div>
          </div>
        </section>

        <div className="container">
          <div className="img-grid img-grid--facilities">
            <Image src="/images/Collaborative_Robotics_Lab_Workshop.webp"
            height={600}
            width={1500}
            alt="Collaborative Robotics Lab Workshop"
            style={{borderRadius: "15px"}}
            />
          </div>
        </div>

        {/* ---------------- INTERNAL LINKS ---------------- */}
        <section className="section section--tint" aria-labelledby="explore-h">
          <div className="container">
            <p className="eyebrow">EXPLORE FURTHER</p>
            <h2 id="explore-h">Related programs &amp; resources</h2>
            <div className="link-grid">
              <a href="/academics/btech">B.Tech Programs</a>
              <a href="/academics/diploma">Diploma Engineering</a>
              <a href="/academics">Research</a>
              <a href="/laboratories">Laboratories</a>
              <a href="/curriculum">Curriculum</a>
              <a href="/academics/departments/cse">Computer Science Department</a>
              <a href="/Admission/admission-process">Admissions</a>
            </div>
          </div>
        </section>

        {/* ---------------- FAQ ---------------- */}
        <section className="section" aria-labelledby="faq-h">
          <div className="container">
            <p className="eyebrow">FREQUENTLY ASKED QUESTIONS</p>
            <h2 id="faq-h">M.Tech Programme – Frequently Asked Questions</h2>
            <div className="faq-list">
              <details className="faq-item">
                <summary>Which M.Tech specializations are offered?</summary>
                <p>The programme offers Computer Science &amp; Engineering (CSE), Civil Engineering (Structural Engineering) and Mechanical Engineering.</p>
              </details>
              <details className="faq-item">
                <summary>What is the duration of the M.Tech programme?</summary>
                <p>The programme is 2 years long and is divided into 4 semesters.</p>
              </details>
              <details className="faq-item">
                <summary>Is the M.Tech programme AICTE approved?</summary>
                <p>Yes, the M.Tech programme is AICTE approved.</p>
              </details>
              <details className="faq-item">
                <summary>How many seats are available in each specialization?</summary>
                <p>There are 24 seats in each specialization, as stated in the programme datasheet.</p>
              </details>
              <details className="faq-item">
                <summary>What is the eligibility for M.Tech CSE?</summary>
                <p>B.Tech in Computer Science &amp; Engineering (CSE) or Electronics &amp; Communication Engineering (ECE) with a minimum of 50% marks.</p>
              </details>
              <details className="faq-item">
                <summary>What is the eligibility for M.Tech Civil (Structural Engineering)?</summary>
                <p>B.Tech in Civil Engineering with a minimum of 50% marks.</p>
              </details>
              <details className="faq-item">
                <summary>What is the eligibility for M.Tech Mechanical Engineering?</summary>
                <p>B.Tech in Mechanical Engineering with a minimum of 50% marks.</p>
              </details>
              <details className="faq-item">
                <summary>What does the M.Tech programme focus on?</summary>
                <p>The programme focuses on advanced technical knowledge, research capabilities, analytical skills, specialized engineering concepts, practical applications, innovation and emerging technologies.</p>
              </details>
            </div>
          </div>
        </section>

        <AcademicQuickLinks program="mtech" image="/images/Collaborative_Robotics_Lab_Workshop.webp" />

        {/* ---------------- FINAL CTA ---------------- */}
        <section className="final-cta">
          <div className="container final-cta__inner">
            <div>
              <p className="eyebrow eyebrow--light">ADMISSIONS OPEN</p>
              <h2>Begin your postgraduate research journey at Pt. L.R. College of Technology</h2>
              <p>
                Seats for the upcoming academic year are limited across all three M.Tech
                specializations. Enquire now or download the prospectus to learn more.
              </p>
            </div>
            <div className="final-cta__actions">
              <a href="/Admission/admission-process" className="btn btn--gold">
                Enquire Now
              </a>
              <a href="/downloads/Pt. L.R. College of Technology-prospectus.pdf" className="btn btn--outline-light">
                Download Prospectus
              </a>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}