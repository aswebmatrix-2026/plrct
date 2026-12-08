import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import dbConnect from "@/lib/mongodb";
import PlrctSyllabus from "@/models/PlrctSyllabus";
import { streamPdf } from "@/lib/pdfStorage";

export const runtime = "nodejs";

// GET /api/plrct-syllabus/[id]/file            -> inline (viewer)
// GET /api/plrct-syllabus/[id]/file?download=1 -> forced download
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "Invalid syllabus ID" }, { status: 400 });
    }
    await dbConnect();
    const session = await getServerSession(authOptions);
    const filter = session?.user ? { _id: id } : { _id: id, published: true };
    const doc = await PlrctSyllabus.findOne(filter).select("pdfUrl fileName title").lean();
    if (!doc?.pdfUrl) {
      return NextResponse.json({ success: false, message: "Syllabus not found" }, { status: 404 });
    }
    const download = new URL(request.url).searchParams.get("download") === "1";
    const res = await streamPdf(doc.pdfUrl, doc.fileName || `${doc.title}.pdf`, { download });
    if (res.status !== 200) {
      // Fall back to the direct Cloudinary URL if proxying fails.
      return NextResponse.redirect(doc.pdfUrl);
    }
    return res;
  } catch (error) {
    console.error("GET /api/plrct-syllabus/[id]/file failed:", error);
    return NextResponse.json({ success: false, message: "Failed to load PDF" }, { status: 500 });
  }
}
