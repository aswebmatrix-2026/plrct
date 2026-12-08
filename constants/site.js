// constants/site.js
// Single source for the public site URL. Most existing pages use ptlrct.com,
// so that is the fallback; set NEXT_PUBLIC_SITE_URL in the environment to override.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://ptlrct.com").replace(/\/$/, "");
export const COLLEGE_NAME = "Pt. L.R. College of Technology";
