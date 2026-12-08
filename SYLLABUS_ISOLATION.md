# PLRCT syllabus data isolation

- API namespace: `/api/plrct-syllabus`
- MongoDB collection: `plrct_syllabuses` (explicitly set in `models/PlrctSyllabus.js`)
- Cloudinary raw PDF folder: `plrct/plrct-syllabus`
- Legacy `/api/syllabus` handlers were removed from this project so this app cannot write to the old shared model through that route.
- Existing legacy records and files are not automatically migrated or deleted. New reads/writes use only the PLRCT collection.
- Legacy Cloudinary assets are retained when deleting/replacing records unless their `pdfPublicId` belongs to the dedicated `plrct/plrct-syllabus/` folder.

## Optional safe migration

The migration is opt-in, defaults to dry-run, and requires exact source document IDs. It never deletes or updates the source collection.

```bash
# Dry run (no writes)
MONGODB_URI="..." PLRCT_SYLLABUS_SOURCE_COLLECTION="verified_legacy_collection" PLRCT_SYLLABUS_MIGRATION_IDS="ID1,ID2" node scripts/migrate-plrct-syllabuses.mjs

# Apply only after reviewing the dry-run output
MONGODB_URI="..." PLRCT_SYLLABUS_SOURCE_COLLECTION="verified_legacy_collection" PLRCT_SYLLABUS_MIGRATION_IDS="ID1,ID2" node scripts/migrate-plrct-syllabuses.mjs --apply
```

Set `PLRCT_SYLLABUS_SOURCE_COLLECTION` to the exact legacy source collection name verified from the old deployment; the script intentionally has no guessed default. Select IDs only after confirming that each record belongs to PLRCT; do not bulk-copy a collection shared with another website.

## Required environment

Keep the existing `MONGODB_URI` and Cloudinary credentials. No new secret is required. `MAX_PDF_SIZE_MB` continues to control the PDF limit (default 10 MB).
