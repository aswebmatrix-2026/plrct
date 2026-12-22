// constants/academicLinks.js
// One place for internal-link + image data reused by the syllabus,
// datesheet and other academic pages. All images live in /public/images.

export const PROGRAM_CARDS = [
  {
    slug: "btech",
    title: "B.Tech Engineering",
    text: "Semester-wise B.Tech syllabus for every department.",
    image: "/images/lab.webp",
    imageAlt: "Students working in a B.Tech engineering laboratory",
    pageHref: "/academics/btech",
    pageLabel: "About B.Tech",
  },
  {
    slug: "diploma",
    title: "Diploma Engineering",
    text: "Practical, industry-oriented Diploma Engineering syllabus.",
    image: "/images/workshop.webp",
    imageAlt: "Diploma engineering students in the college workshop",
    pageHref: "/academics/diploma",
    pageLabel: "About Diploma",
  },
  {
    slug: "mtech",
    title: "M.Tech Engineering",
    text: "Postgraduate syllabus and specialisations.",
    image: "/images/Collaborative_Robotics_Lab_Workshop.webp",
    imageAlt: "M.Tech research in the robotics laboratory",
    pageHref: "/academics/mtech",
    pageLabel: "About M.Tech",
  },
  {
    slug: "bba",
    title: "BBA",
    text: "Semester-wise Bachelor of Business Administration syllabus.",
    image: "/images/auditorium.webp",
    imageAlt: "College auditorium used for management seminars",
    pageHref: "/academics/bba",
    pageLabel: "About BBA",
  },
  {
    slug: "bca",
    title: "BCA",
    text: "Semester-wise Bachelor of Computer Applications syllabus.",
    image: "/images/computerlab.webp",
    imageAlt: "Students working in the computer lab",
    pageHref: "/academics/bca",
    pageLabel: "About BCA",
  },
];

export const DEPARTMENT_CARDS = [
  { slug: "cse", name: "Computer Science Engineering", short: "CSE", title: "Computer Science Engineering", image: "/images/computerlab.webp", href: "/academics/departments/cse" },
  { slug: "ee", name: "Electrical Engineering", short: "EE", title: "Electrical Engineering", image: "/images/electrical.webp", href: "/academics/departments/ee" },
  { slug: "me", name: "Mechanical Engineering", short: "ME", title: "Mechanical Engineering", image: "/images/Mechanical.webp", href: "/academics/departments/me" },
  { slug: "ce", name: "Civil Engineering", short: "CE", title: "Civil Engineering", image: "/images/civil.webp", href: "/academics/departments/ce" },
  { slug: "ece", name: "Electronics & Communication Engineering", short: "ECE", title: "Electronics & Communication", image: "/images/ece.webp", href: "/academics/departments/ece" },
  { slug: "applied-science", name: "Applied Science", short: "Applied Science", title: "Applied Science", image: "/images/applied.webp", href: "/academics/departments/applied-science" },
];

// Related-resource links shown at the bottom of syllabus / datesheet pages.
export const RESOURCE_LINKS = [
  { href: "/datesheet", title: "Exam Datesheet", text: "Download the latest examination date sheets.", image: "/images/student.webp" },
  { href: "/examination-cell", title: "Examination Cell", text: "Exam forms, results and re-evaluation notices.", image: "/images/library_image.webp" },
  { href: "/academic-calendar", title: "Academic Calendar", text: "Semester dates, holidays and exam schedule.", image: "/images/college.webp" },
  { href: "/curriculum", title: "Curriculum", text: "Outcome-based curriculum structure.", image: "/images/lab.webp" },
  { href: "/notice-board", title: "Notice Board", text: "Official college notices and circulars.", image: "/images/auditorium.webp" },
  { href: "/Admission/admission-process", title: "Admissions", text: "Step-by-step admission guidance.", image: "/images/hostel.webp" },
];
