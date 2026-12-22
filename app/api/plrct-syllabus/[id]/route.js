import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import mongoose from "mongoose";
import { authOptions } from "@/lib/authOptions";
import dbConnect from "@/lib/mongodb";
import { uploadPdfBuffer, destroyRawFile, validatePdfFile } from "@/lib/pdfStorage";
import PlrctSyllabus from "@/models/PlrctSyllabus";
import { getDepartmentsForProgram } from "@/constants/syllabus";

const UPLOAD_FOLDER = "plrct/plrct-syllabus";
const MAX_PDF_SIZE_MB = Number(process.env.MAX_PDF_SIZE_MB || 10);

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user ? session : null;
}
function validId(id) {
  return typeof id === "string" && mongoose.Types.ObjectId.isValid(id);
}
function isDedicatedPlrctFile(publicId) {
  return typeof publicId === "string" && publicId.startsWith(`${UPLOAD_FOLDER}/`);
}

// GET /api/plrct-syllabus/[id]
export async function GET(request, { params }) {
  try {
    await dbConnect();
    const { id } = await params;
    if (!validId(id)) return NextResponse.json({ success: false, message: "Invalid syllabus ID" }, { status: 400 });

    const session = await getServerSession(authOptions);
    const filter = session?.user ? { _id: id } : { _id: id, published: true };
    const doc = await PlrctSyllabus.findOne(filter).lean();
    if (!doc) return NextResponse.json({ success: false, message: "Syllabus not found" }, { status: 404 });
    return NextResponse.json({ success: true, data: doc });
  } catch (error) {
    console.error("GET /api/plrct-syllabus/[id] failed:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch syllabus" }, { status: 500 });
  }
}

// PUT /api/plrct-syllabus/[id]
export async function PUT(request, { params }) {
  try {
    if (!(await requireAdmin())) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    await dbConnect();
    const { id } = await params;
    if (!validId(id)) return NextResponse.json({ success: false, message: "Invalid syllabus ID" }, { status: 400 });

    const existing = await PlrctSyllabus.findById(id);
    if (!existing) return NextResponse.json({ success: false, message: "Syllabus not found" }, { status: 404 });

    const formData = await request.formData();
    const update = {};
    for (const field of ["title", "program", "department", "semester", "academicYear"]) {
      const value = formData.get(field);
      if (value !== null && value.toString().trim()) update[field] = value.toString().trim();
    }
    const syllabusYear = formData.get("syllabusYear");
    if (syllabusYear !== null) {
      const year = Number(syllabusYear);
      if (!Number.isInteger(year)) return NextResponse.json({ success: false, message: "Invalid syllabus year" }, { status: 400 });
      update.syllabusYear = year;
    }
    const description = formData.get("description");
    const featured = formData.get("featured");
    const published = formData.get("published");
    if (description !== null) update.description = description.toString().trim();
    if (featured !== null) update.featured = featured === "true";
    if (published !== null) update.published = published === "true";

    if (!getDepartmentsForProgram((update.program || existing.program)).includes((update.department || existing.department))) {
      return NextResponse.json({ success: false, message: "Selected department does not belong to this program." }, { status: 400 });
    }

    const file = formData.get("pdf");
    let uploadedFile = null;
    if (file && typeof file !== "string" && file.size > 0) {
      const checked = await validatePdfFile(file, MAX_PDF_SIZE_MB);
      if (checked.error) {
        return NextResponse.json({ success: false, message: checked.error }, { status: checked.status });
      }
      try {
        uploadedFile = await uploadPdfBuffer(checked.buffer, file.name, UPLOAD_FOLDER);
      } catch (uploadError) {
        console.error("PLRCT syllabus PDF replacement failed:", uploadError);
        return NextResponse.json({ success: false, message: "New PDF upload failed. Existing PDF was kept." }, { status: 502 });
      }
      update.pdfUrl = uploadedFile.secure_url;
      update.pdfPublicId = uploadedFile.public_id;
      update.fileName = file.name;
      update.fileSize = file.size;
      update.fileType = "application/pdf";
    }

    let updated;
    try {
      updated = await PlrctSyllabus.findByIdAndUpdate(id, update, { new: true, runValidators: true });
    } catch (dbError) {
      if (uploadedFile?.public_id) {
        await destroyRawFile(uploadedFile.public_id).catch(() => {});
      }
      throw dbError;
    }

    // Only remove a prior file known to be inside PLRCT's dedicated folder.
    // Migrated/legacy URLs are left intact to avoid deleting another site's asset.
    if (uploadedFile && isDedicatedPlrctFile(existing.pdfPublicId)) {
      await destroyRawFile(existing.pdfPublicId).catch((cleanupError) => {
        console.error("Old PLRCT PDF cleanup failed:", cleanupError);
      });
    }
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("PUT /api/plrct-syllabus/[id] failed:", error);
    if (error.name === "ValidationError") {
      return NextResponse.json({ success: false, message: Object.values(error.errors)[0]?.message || "Invalid data" }, { status: 400 });
    }
    return NextResponse.json({ success: false, message: "Failed to update syllabus" }, { status: 500 });
  }
}

// DELETE /api/plrct-syllabus/[id]
export async function DELETE(request, { params }) {
  try {
    if (!(await requireAdmin())) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    await dbConnect();
    const { id } = await params;
    if (!validId(id)) return NextResponse.json({ success: false, message: "Invalid syllabus ID" }, { status: 400 });

    const doc = await PlrctSyllabus.findById(id);
    if (!doc) return NextResponse.json({ success: false, message: "Syllabus not found" }, { status: 404 });
    await PlrctSyllabus.findByIdAndDelete(id);

    if (isDedicatedPlrctFile(doc.pdfPublicId)) {
      await destroyRawFile(doc.pdfPublicId).catch((error) => {
        console.error("PLRCT syllabus PDF cleanup failed:", error);
      });
    }
    return NextResponse.json({ success: true, message: "Syllabus deleted successfully" });
  } catch (error) {
    console.error("DELETE /api/plrct-syllabus/[id] failed:", error);
    return NextResponse.json({ success: false, message: "Failed to delete syllabus" }, { status: 500 });
  }
}
