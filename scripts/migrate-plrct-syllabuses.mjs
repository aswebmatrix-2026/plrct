#!/usr/bin/env node
/**
 * Safe, opt-in migration from a legacy syllabus collection.
 *
 * Dry-run is the default. To apply, set PLRCT_SYLLABUS_MIGRATION_IDS to a
 * comma-separated allow-list of exact MongoDB _id values and pass --apply.
 * No source records or collections are modified or deleted.
 */
import mongoose from "mongoose";

const uri = process.env.MONGODB_URI?.trim();
const sourceName = process.env.PLRCT_SYLLABUS_SOURCE_COLLECTION?.trim();
const targetName = "plrct_syllabuses";
const ids = (process.env.PLRCT_SYLLABUS_MIGRATION_IDS || "")
  .split(",").map((value) => value.trim()).filter(Boolean);
const apply = process.argv.includes("--apply");

if (!uri) {
  console.error("Missing MONGODB_URI.");
  process.exit(1);
}
if (!ids.length) {
  console.error("Set PLRCT_SYLLABUS_MIGRATION_IDS to explicit source document IDs. No broad migration is allowed.");
  process.exit(1);
}
if (!sourceName) {
  console.error("Set PLRCT_SYLLABUS_SOURCE_COLLECTION to the exact legacy collection name after verifying it in the source deployment.");
  process.exit(1);
}
if (sourceName === targetName) {
  console.error("Source and target collections must be different.");
  process.exit(1);
}

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  const db = mongoose.connection.db;
  const source = db.collection(sourceName);
  const target = db.collection(targetName);
  const objectIds = ids.map((id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) throw new Error(`Invalid ObjectId: ${id}`);
    return new mongoose.Types.ObjectId(id);
  });

  const docs = await source.find({ _id: { $in: objectIds } }).toArray();
  const found = new Set(docs.map((doc) => String(doc._id)));
  const missing = ids.filter((id) => !found.has(id));
  let copied = 0;
  let skipped = 0;

  console.log(`Mode: ${apply ? "APPLY" : "DRY RUN"}`);
  console.log(`Source: ${sourceName}`);
  console.log(`Target: ${targetName}`);
  console.log(`Requested: ${ids.length}; found: ${docs.length}; missing: ${missing.length}`);
  if (missing.length) console.log("Missing IDs:", missing.join(", "));

  for (const doc of docs) {
    const existingId = await target.findOne({ _id: doc._id }, { projection: { _id: 1 } });
    const duplicate = await target.findOne({
      title: doc.title,
      program: doc.program,
      department: doc.department,
      semester: doc.semester,
      academicYear: doc.academicYear,
    }, { projection: { _id: 1 } });

    if (existingId || duplicate) {
      skipped += 1;
      console.log(`SKIP ${doc._id}: target already contains this ID or syllabus identity.`);
      continue;
    }

    if (apply) await target.insertOne(doc);
    copied += 1;
    console.log(`${apply ? "COPIED" : "WOULD COPY"} ${doc._id}: ${doc.title || "(untitled)"}`);
  }

  console.log(`${apply ? "Copied" : "Would copy"}: ${copied}; skipped: ${skipped}.`);
  if (!apply) console.log("No changes made. Re-run with --apply after reviewing the selected IDs.");
} catch (error) {
  console.error("Migration failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
