# Syllabus, Datesheet, GSAP & Linking Update

## After copying these files
1. `npm install`  (use `install`, not `ci` — `gsap` and `nanoid` were added, so the lockfile must be refreshed)
2. `npm run dev`, then check: `/academics/resources/syllabus`, `/datesheet`, `/admin/syllabus`, `/admin/datesheet`
3. Env needed (already used by the project): `MONGODB_URI`, Cloudinary keys, NextAuth keys.

## Syllabus — what was wrong and what changed
- **Uploads saved as Draft by default** → invisible on the website. The Add form now defaults to *Published*, and the button/toast say clearly when you save a Draft.
- **Academic-year filter collapsed** to the one selected year (public + admin). Years now come from a separate lookup (`/api/plrct-syllabus?meta=years`).
- **Semester filter** showed 8 semesters for every program; now follows the program (Diploma 6, B.Tech 8, M.Tech 4).
- **Errors were swallowed** (page showed "No syllabus" when the API failed). Now shows an error + Try Again.
- **Two duplicate pages** (`/syllabus` and `/academics/resources/syllabus`). `/syllabus` is removed and permanently redirected to the canonical page.
- **Download button did nothing special** (browsers ignore `download` on cross-origin Cloudinary URLs). PDFs are now served through `/api/plrct-syllabus/[id]/file` (inline for the viewer, `?download=1` for real downloads). Detail page also has "Open in new tab" for phones.
- **Cloudinary upload**: public_id is now built explicitly (`slug-timestamp.pdf`) for raw files, shared helper in `lib/pdfStorage.js`.
- Server-side first render of the list (fast + SEO), no-store fetches, nested `<main>` removed, hero placeholder replaced with a real image.

## Datesheet (new, fully backend-managed)
- Model `models/Datesheet.js` (collection `plrct_datesheets`), API `/api/datesheets` (+ `[id]`, `[id]/file`).
- Admin: `/admin/datesheet` (list, publish/unpublish, edit, delete), `/admin/datesheet/add`, `/admin/datesheet/edit/[id]` — added to the admin sidebar.
- Public: `/datesheet` with search/program/exam-type filters, View + Download.
- Datesheets are **published immediately** unless you switch to Draft.

## GSAP
- `gsap` added to `package.json`. `lib/gsapClient.js` + `components/animations/SiteAnimations.jsx` (mounted in `app/layout.tsx`, skipped on `/admin`, respects *reduced motion*).
- Use on any public element: `data-gsap="fade-up|fade-left|fade-right|zoom|fade"`, `data-gsap-stagger` + `data-gsap-item`, `data-gsap-hero` + `data-gsap-hero-item`, `data-gsap-parallax`, `data-gsap-count`.
- Already applied to: Syllabus page, Datesheet page, and the new quick-links block on all department/program pages.

## Internal linking + images (all from `/public/images`)
- Syllabus page: program cards, department cards, related-resource cards, latest-datesheets strip; deep links like `/academics/resources/syllabus?program=btech&department=cse#syllabus-search`.
- New `components/AcademicQuickLinks.jsx` on CSE, EE, ME, CE, ECE, Applied Science, B.Tech, Diploma, M.Tech pages.
- Examination Cell now links to Datesheet + Syllabus.
- Central data: `constants/academicLinks.js`, `constants/site.js`.

## Other bugs fixed
- `nanoid` was imported by notices/admission code but missing from `package.json` (build/runtime failure) → added.
- ~30 dead internal links fixed (e.g. `/academics/resources/curriculum`, `/about/...`, `/courses/...`, `/admissions`, `/apply`); safety redirects added in `next.config.ts`.
- Navbar: About / Admissions / IQAC top-level links pointed to non-existent URLs (case-sensitive on Linux/Vercel).
- Admin sidebar had a "Settings" link to a page that doesn't exist → removed. Dead "Forgot Password" link removed.
- `middleware.js`: `/admin` itself was not protected, only `/admin/...` → fixed.
- BCA page "Overview/Eligibility" jump links now scroll to the sections.

## Not verified here (no network / dependencies in my environment)
All 192 source files parse cleanly and every import/internal link was checked by script, but **I could not run `next build` or open it in a browser**. Please run a build and test one syllabus upload + one datesheet upload on staging.

## Known limitation to watch
Vercel serverless functions reject request bodies over ~4.5 MB. If admins upload larger PDFs on Vercel, the upload will fail with a 413 — compress the PDF, or ask for the direct-to-Cloudinary signed upload upgrade.
