import { NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/mongodb";
import ContactInquiry from "@/models/ContactInquiry";
import { requireAdmin } from "@/lib/requireAdmin";

export async function PATCH(req, { params }) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid inquiry ID." }, { status: 400 });
    }

    const body = await req.json();
    const allowedStatuses = ["new", "contacted", "resolved"];
    if (!allowedStatuses.includes(body.status)) {
      return NextResponse.json({ error: "Invalid inquiry status." }, { status: 400 });
    }

    await dbConnect();
    const inquiry = await ContactInquiry.findByIdAndUpdate(
      id, { $set: { status: body.status } }, { new: true, runValidators: true }
    );
    if (!inquiry) return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
    return NextResponse.json({ inquiry });
  } catch (err) {
    console.error("Updating inquiry failed:", err);
    return NextResponse.json({ error: "Update failed." }, { status: 500 });
  }
}
