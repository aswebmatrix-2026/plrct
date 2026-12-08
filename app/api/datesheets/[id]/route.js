import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import dbConnect from "@/lib/mongodb";
import Datesheet from "@/models/Datesheet";
import { uploadPdfBuffer, destroyRawFile, validatePdfFile } from "@/lib/pdfStorage";

export const runtime = "nodejs";

const UPLOAD_FOLDER = "plrct/plrct-datesheets";
const MAX_PDF_SIZE_MB = Number(process.env.MAX_PDF_SIZE_MB || 10);

const validId = (id) => typeof id === "string" && mongoose.Types.ObjectId.isValid(id);
const isDedicatedFile = (pid) => typeof pid === "string" && pid.startsWith(`${UPLOAD_FOLDER}/`);

async function adminSession() {
  const session = await getServerSession(authOptions);
  return session?.user ? session : null;
}
function parseDate(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    if (!validId(id)) return NextResponse.json({ success: false, message: "Invalid ID" }, { status: 400 });
    await dbConnect();
    const admin = await adminSession();
    const doc = await Datesheet.findOne(admin ? { _id: id } : { _id: id, published: true }).lean();
    if (!doc) return NextResponse.json({ success: false, message: "Datesheet not found" }, { status: 404 });
    return NextResponse.json({ success: true, data: doc });
  } catch (error) {
    console.error("GET /api/datesheets/[id] failed:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch datesheet" }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    if (!(await adminSession())) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    if (!validId(id)) return NextResponse.json({ success: false, message: "Invalid ID" }, { status: 400 });
    await dbConnect();

    const existing = await Datesheet.findById(id);
    if (!existing) return NextResponse.json({ success: false, message: "Datesheet not found" }, { status: 404 });

    const fd = await request.formData();
    const update = {};
    for (const f of ["title", "program", "examType", "session"]) {
      const v = fd.get(f);
      if (v !== null && v.toString().trim()) update[f] = v.toString().trim();
    }
    if (fd.get("semester") !== null) update.semester = fd.get("semester").toString();
    if (fd.get("description") !== null) update.description = fd.get("description").toString().trim();
    if (fd.get("examStartDate") !== null) update.examStartDate = parseDate(fd.get("examStartDate"));
    if (fd.get("examEndDate") !== null) update.examEndDate = parseDate(fd.get("examEndDate"));
    if (fd.get("featured") !== null) update.featured = fd.get("featured") === "true";
    if (fd.get("published") !== null) update.published = fd.get("published") === "true";

    const file = fd.get("pdf");
    let uploaded = null;
    if (file && typeof file !== "string" && file.size > 0) {
      const checked = await validatePdfFile(file, MAX_PDF_SIZE_MB);
      if (checked.error) return NextResponse.json({ success: false, message: checked.error }, { status: checked.status });
      try {
        uploaded = await uploadPdfBuffer(checked.buffer, file.name, UPLOAD_FOLDER);
      } catch (e) {
        console.error("Datesheet PDF replacement failed:", e);
        return NextResponse.json({ success: false, message: "New PDF upload failed. Existing PDF was kept." }, { status: 502 });
      }
      update.pdfUrl = uploaded.secure_url;
      update.pdfPublicId = uploaded.public_id;
      update.fileName = file.name;
      update.fileSize = file.size;
    }

    let updated;
    try {
      updated = await Datesheet.findByIdAndUpdate(id, update, { new: true, runValidators: true });
    } catch (dbError) {
      if (uploaded?.public_id) await destroyRawFile(uploaded.public_id).catch(() => {});
      throw dbError;
    }
    if (uploaded && isDedicatedFile(existing.pdfPublicId)) {
      await destroyRawFile(existing.pdfPublicId).catch(() => {});
    }
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("PUT /api/datesheets/[id] failed:", error);
    if (error.name === "ValidationError") {
      return NextResponse.json({ success: false, message: Object.values(error.errors)[0]?.message || "Invalid data" }, { status: 400 });
    }
    return NextResponse.json({ success: false, message: "Failed to update datesheet" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    if (!(await adminSession())) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    if (!validId(id)) return NextResponse.json({ success: false, message: "Invalid ID" }, { status: 400 });
    await dbConnect();
    const doc = await Datesheet.findById(id);
    if (!doc) return NextResponse.json({ success: false, message: "Datesheet not found" }, { status: 404 });
    await Datesheet.findByIdAndDelete(id);
    if (isDedicatedFile(doc.pdfPublicId)) await destroyRawFile(doc.pdfPublicId).catch(() => {});
    return NextResponse.json({ success: true, message: "Datesheet deleted successfully" });
  } catch (error) {
    console.error("DELETE /api/datesheets/[id] failed:", error);
    return NextResponse.json({ success: false, message: "Failed to delete datesheet" }, { status: 500 });
  }
}
