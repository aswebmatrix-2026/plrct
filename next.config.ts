import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },
  async redirects() {
    return [
      // One canonical syllabus page. The old /syllabus page duplicated it with a
      // different layout and an unreliable data fetch.
      { source: "/syllabus", destination: "/academics/resources/syllabus", permanent: true },
      { source: "/academics/syllabus", destination: "/academics/resources/syllabus", permanent: true },
      { source: "/academics/resources/datesheet", destination: "/datesheet", permanent: true },
      { source: "/academics/resources/examination-cell", destination: "/examination-cell", permanent: true },
      // Navbar / legacy URLs that had no matching page (folders are case-sensitive on Linux/Vercel).
      { source: "/about", destination: "/About/overview", permanent: false },
      { source: "/admissions", destination: "/Admission/admission-process", permanent: false },
      { source: "/courses", destination: "/academics", permanent: false },
    ];
  },
};

export default nextConfig;
