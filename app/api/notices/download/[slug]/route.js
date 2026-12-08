import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Notice from "@/models/Notice";

export async function GET(_request, { params }) {
  try {
    const { slug } = await params;
    await dbConnect();

    const notice = await Notice.findOneAndUpdate(
      { id: slug, status: "Published" },
      { $inc: { downloads: 1 } },
      { new: true }
    ).lean();

    if (!notice || !notice.pdfUrl) {
      return NextResponse.json({ error: "PDF not found for this notice." }, { status: 404 });
    }

    return NextResponse.redirect(notice.pdfUrl);
  } catch (error) {
    console.error("Notice PDF download failed:", error);
    return NextResponse.json({ error: "Could not download notice PDF." }, { status: 500 });
  }
}
