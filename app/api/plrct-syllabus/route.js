import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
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

// GET /api/plrct-syllabus
export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const session = await getServerSession(authOptions);
    const isAdmin = !!session?.user;
    const query = {};

    // Lightweight meta lookup: distinct academic years of published syllabi.
    // The public filter needs this independent of the currently applied filters.
    if (searchParams.get("meta") === "years") {
      const years = await PlrctSyllabus.distinct("academicYear", { published: true });
      years.sort().reverse();
      return NextResponse.json({ success: true, data: years });
    }

    const published = searchParams.get("published");
    if (!isAdmin) {
      query.published = true;
      if (published === "false") {
        return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
      }
    } else if (published === "true" || published === "false") {
      query.published = published === "true";
    }

    for (const field of ["program", "department", "semester", "academicYear"]) {
      const value = searchParams.get(field);
      if (value && value !== "all") query[field] = value;
    }
    if (searchParams.get("featured") === "true") query.featured = true;

    const search = searchParams.get("search")?.trim();
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      query.$or = [
        { title: regex }, { department: regex }, { program: regex }, { academicYear: regex },
      ];
    }

    const docs = await PlrctSyllabus.find(query).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, count: docs.length, data: docs });
  } catch (error) {
    console.error("GET /api/plrct-syllabus failed:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch syllabus list" }, { status: 500 });
  }
}

// POST /api/plrct-syllabus (multipart/form-data)
export async function POST(request) {
  try {
    if (!(await requireAdmin())) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const formData = await request.formData();
    const title = formData.get("title")?.toString().trim();
    const program = formData.get("program")?.toString();
    const department = formData.get("department")?.toString();
    const semester = formData.get("semester")?.toString();
    const academicYear = formData.get("academicYear")?.toString().trim();
    const syllabusYearRaw = formData.get("syllabusYear")?.toString();
    const syllabusYear = Number(syllabusYearRaw);
    const description = formData.get("description")?.toString().trim() || "";
    const featured = formData.get("featured") === "true";
    const published = formData.get("published") === "true";
    const file = formData.get("pdf");

    if (!title || !program || !department || !semester || !academicYear || !syllabusYearRaw || !Number.isInteger(syllabusYear)) {
      return NextResponse.json({ success: false, message: "Please fill in all required fields with valid values." }, { status: 400 });
    }
    if (!getDepartmentsForProgram(program).includes(department)) {
      return NextResponse.json({ success: false, message: "Selected department does not belong to this program." }, { status: 400 });
    }

    const checked = await validatePdfFile(file, MAX_PDF_SIZE_MB);
    if (checked.error) {
      return NextResponse.json({ success: false, message: checked.error }, { status: checked.status });
    }

    let uploadResult;
    try {
      uploadResult = await uploadPdfBuffer(checked.buffer, file.name, UPLOAD_FOLDER);
    } catch (uploadError) {
      console.error("PLRCT syllabus PDF upload failed:", uploadError);
      return NextResponse.json({ success: false, message: "PDF upload failed. Please try again." }, { status: 502 });
    }

    try {
      const syllabus = await PlrctSyllabus.create({
        title, program, department, semester, academicYear, syllabusYear, description,
        pdfUrl: uploadResult.secure_url, pdfPublicId: uploadResult.public_id,
        fileName: file.name, fileSize: file.size, fileType: "application/pdf", featured, published,
      });
      return NextResponse.json({ success: true, data: syllabus }, { status: 201 });
    } catch (dbError) {
      // Avoid leaving an orphaned file if the database insert fails.
      if (uploadResult?.public_id) {
        await destroyRawFile(uploadResult.public_id).catch(() => {});
      }
      throw dbError;
    }
  } catch (error) {
    console.error("POST /api/plrct-syllabus failed:", error);
    if (error.name === "ValidationError") {
      return NextResponse.json({ success: false, message: Object.values(error.errors)[0]?.message || "Invalid data" }, { status: 400 });
    }
    return NextResponse.json({ success: false, message: "Failed to create syllabus" }, { status: 500 });
  }
}
