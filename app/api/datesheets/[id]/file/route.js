import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import dbConnect from "@/lib/mongodb";
import Datesheet from "@/models/Datesheet";
import { streamPdf } from "@/lib/pdfStorage";

export const runtime = "nodejs";

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "Invalid ID" }, { status: 400 });
    }
    await dbConnect();
    const session = await getServerSession(authOptions);
    const doc = await Datesheet.findOne(session?.user ? { _id: id } : { _id: id, published: true })
      .select("pdfUrl fileName title")
      .lean();
    if (!doc?.pdfUrl) return NextResponse.json({ success: false, message: "Datesheet not found" }, { status: 404 });

    const download = new URL(request.url).searchParams.get("download") === "1";
    const res = await streamPdf(doc.pdfUrl, doc.fileName || `${doc.title}.pdf`, { download });
    return res.status === 200 ? res : NextResponse.redirect(doc.pdfUrl);
  } catch (error) {
    console.error("GET /api/datesheets/[id]/file failed:", error);
    return NextResponse.json({ success: false, message: "Failed to load PDF" }, { status: 500 });
  }
}
