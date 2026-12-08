import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import dbConnect from "@/lib/mongodb";
import Datesheet from "@/models/Datesheet";
import { uploadPdfBuffer, destroyRawFile, validatePdfFile } from "@/lib/pdfStorage";

export const runtime = "nodejs";

const UPLOAD_FOLDER = "plrct/plrct-datesheets";
const MAX_PDF_SIZE_MB = Number(process.env.MAX_PDF_SIZE_MB || 10);

async function isAdminSession() {
  const session = await getServerSession(authOptions);
  return !!session?.user;
}

function parseDate(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

// GET /api/datesheets  (public: published only; admin: everything)
export async function GET(request) {
  try {
    await dbConnect();
    const admin = await isAdminSession();
    const { searchParams } = new URL(request.url);
    const query = {};

    const published = searchParams.get("published");
    if (!admin) query.published = true;
    else if (published === "true" || published === "false") query.published = published === "true";

    for (const field of ["program", "semester", "examType", "session"]) {
      const v = searchParams.get(field);
      if (v && v !== "all") query[field] = v;
    }
    const search = searchParams.get("search")?.trim();
    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      query.$or = [{ title: rx }, { session: rx }, { examType: rx }, { program: rx }];
    }
    const limit = Math.min(Number(searchParams.get("limit")) || 100, 200);

    const docs = await Datesheet.find(query)
      .sort({ featured: -1, createdAt: -1 })
      .limit(limit)
      .lean();
    return NextResponse.json({ success: true, count: docs.length, data: docs });
  } catch (error) {
    console.error("GET /api/datesheets failed:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch datesheets" }, { status: 500 });
  }
}

// POST /api/datesheets (admin, multipart/form-data)
export async function POST(request) {
  try {
    if (!(await isAdminSession())) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }
    await dbConnect();
    const fd = await request.formData();
    const title = fd.get("title")?.toString().trim();
    const program = fd.get("program")?.toString();
    const examType = fd.get("examType")?.toString();
    const session = fd.get("session")?.toString().trim();
    if (!title || !program || !examType || !session) {
      return NextResponse.json({ success: false, message: "Please fill in all required fields." }, { status: 400 });
    }

    const file = fd.get("pdf");
    const checked = await validatePdfFile(file, MAX_PDF_SIZE_MB);
    if (checked.error) {
      return NextResponse.json({ success: false, message: checked.error }, { status: checked.status });
    }

    let uploaded;
    try {
      uploaded = await uploadPdfBuffer(checked.buffer, file.name, UPLOAD_FOLDER);
    } catch (e) {
      console.error("Datesheet PDF upload failed:", e);
      return NextResponse.json({ success: false, message: "PDF upload failed. Please try again." }, { status: 502 });
    }

    try {
      const doc = await Datesheet.create({
        title,
        program,
        semester: fd.get("semester")?.toString() || "",
        examType,
        session,
        examStartDate: parseDate(fd.get("examStartDate")),
        examEndDate: parseDate(fd.get("examEndDate")),
        description: fd.get("description")?.toString().trim() || "",
        pdfUrl: uploaded.secure_url,
        pdfPublicId: uploaded.public_id,
        fileName: file.name,
        fileSize: file.size,
        featured: fd.get("featured") === "true",
        // Datesheets are time-sensitive, so they go live unless explicitly saved as draft.
        published: fd.get("published") !== "false",
      });
      return NextResponse.json({ success: true, data: doc }, { status: 201 });
    } catch (dbError) {
      await destroyRawFile(uploaded.public_id).catch(() => {});
      throw dbError;
    }
  } catch (error) {
    console.error("POST /api/datesheets failed:", error);
    if (error.name === "ValidationError") {
      return NextResponse.json({ success: false, message: Object.values(error.errors)[0]?.message || "Invalid data" }, { status: 400 });
    }
    return NextResponse.json({ success: false, message: "Failed to create datesheet" }, { status: 500 });
  }
}
