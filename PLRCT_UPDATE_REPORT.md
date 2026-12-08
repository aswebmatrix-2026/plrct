# PLRCT project update report

## Implemented

- Replaced the old syllabus API namespace with `/api/plrct-syllabus` for admin listing, create, edit, delete, public listing, explorer and dynamic syllabus detail data.
- Added dedicated API handlers:
  - `app/api/plrct-syllabus/route.js` — GET and POST
  - `app/api/plrct-syllabus/[id]/route.js` — GET, PUT and DELETE
- Added `models/PlrctSyllabus.js` with an explicit MongoDB collection name: `plrct_syllabuses`.
- Removed the old `/api/syllabus` handlers and unused `models/Syllabus.js` from this project. The old collection is not dropped, modified or migrated automatically.
- Added upload isolation to Cloudinary folder `plrct/plrct-syllabus`; uploads use unique filenames and `overwrite: false`. PDF MIME type, extension, size and PDF signature are checked.
- Existing/legacy Cloudinary assets are retained on deletion/replacement unless their public ID is in the new dedicated folder.
- Added an opt-in migration script. It defaults to dry-run, requires an explicit verified source collection and explicit document IDs, skips target duplicates, preserves original document IDs and never deletes source data.
- Fixed academic-year option generation to trim, deduplicate and filter empty values. Audited JSX `.map()` return roots; no missing React keys were found in the inspected JSX/TSX/JS source.
- Added a dedicated responsive admin placement stylesheet and redesigned the admin placement page/table/statistics/search/modal. The public `styles/placements.css` was left unchanged and remains used by the public placements page.
- Added robust loading/error handling to the admin placement list and modal save actions.
- Added migration documentation and optional environment-variable notes.

## Files added

- `app/api/plrct-syllabus/route.js`
- `app/api/plrct-syllabus/[id]/route.js`
- `models/PlrctSyllabus.js`
- `styles/admin-placements.css`
- `scripts/migrate-plrct-syllabuses.mjs`
- `SYLLABUS_ISOLATION.md`

## Files removed

- `app/api/syllabus/route.js`
- `app/api/syllabus/[id]/route.js`
- `models/Syllabus.js`

## Files modified

- `.env.example`
- `package.json`
- `app/admin/syllabus/page.jsx`
- `app/admin/syllabus/add/page.jsx`
- `app/admin/syllabus/edit/[id]/page.jsx`
- `app/(website)/syllabus/page.jsx`
- `app/(website)/academics/resources/syllabus/SyllabusExplorer.jsx`
- `app/(website)/academics/resources/syllabus/[id]/page.jsx`
- `app/admin/placements/page.js`
- `components/PlacementModal.js`

## Environment and migration

No new application secret is required. Keep the existing `MONGODB_URI` and Cloudinary credentials configured. `MAX_PDF_SIZE_MB` controls the PDF upload limit (default 10 MB).

See `SYLLABUS_ISOLATION.md` for the exact dry-run and apply commands. Migration requires:
- `PLRCT_SYLLABUS_SOURCE_COLLECTION` — exact legacy collection name verified from the old deployment
- `PLRCT_SYLLABUS_MIGRATION_IDS` — comma-separated IDs confirmed to belong to PLRCT
- `--apply` to write; without it, the script is dry-run only

Do not bulk-copy a collection shared with another site. No migration was run because no database credentials or verified source IDs were provided.

## Verification performed

- TypeScript parser syntax pass across 171 `.js`, `.jsx`, `.ts` and `.tsx` source files: 0 syntax errors.
- `node --check` passed for both new API route files, the migration script, and the modified placement JavaScript files.
- Static JSX map audit: 0 JSX map roots missing a `key` prop.
- Search of executable source: 0 remaining `/api/syllabus` references.
- Confirmed the old syllabus API route directory and old model file are removed from this project.
- Confirmed the new model explicitly targets `plrct_syllabuses` and the new PDF uploader uses `plrct/plrct-syllabus`.

## Verification blocked / remaining deployment checks

- `npm ci` was attempted but did not complete in this environment; registry access timed out and the npm cache had no offline package data.
- Consequently `npm run lint` could not run (`eslint: not found`) and `npm run build` could not run (`next: not found`). These are not reported as passing.
- Live MongoDB GET/POST/PUT/DELETE tests and real Cloudinary PDF upload/view/download tests could not be run because no database or Cloudinary credentials were supplied.
- Browser-based visual/responsive testing was not available. The stylesheet includes desktop, tablet and mobile breakpoints, but final rendering should be checked after installing dependencies and running the app in a browser.

## Recommended deployment sequence

1. Install dependencies with `npm ci` in your deployment/build environment.
2. Configure the existing MongoDB and Cloudinary environment variables.
3. Deploy the new build; the app will begin using only `plrct_syllabuses`.
4. If old PLRCT syllabus rows must be retained, identify their exact source collection and IDs, run the migration in dry-run, review it, then rerun with `--apply`.
5. Verify an admin can create, edit, publish, unpublish and delete a test syllabus, and that public listing/detail/PDF actions work.
6. Run `npm run lint` and `npm run build` in the environment with dependencies installed before production release.
