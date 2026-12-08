import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import ContactInquiry from "@/models/ContactInquiry";
import { requireAdmin } from "@/lib/requireAdmin";
import { rateLimit, getClientIp } from "@/lib/rateLimit";

export async function POST(req) {
  try {
    const limited = rateLimit(`contact:${getClientIp(req)}`, 5, 10 * 60 * 1000);
    if (!limited.ok) {
      return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const mobile = typeof body.mobile === "string" ? body.mobile.trim() : "";
    const course = typeof body.course === "string" ? body.course.trim() : "";

    if (!fullName || !email || !mobile || !course) {
      return NextResponse.json({ error: "Please fill in all required fields." }, { status: 400 });
    }
    if (!/^\\S+@\\S+\\.\\S+$/.test(email) || email.length > 254) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (fullName.length > 120 || mobile.length > 30 || course.length > 120) {
      return NextResponse.json({ error: "One or more fields are too long." }, { status: 400 });
    }

    await dbConnect();
    const inquiry = await ContactInquiry.create({
      fullName, email, mobile,
      city: typeof body.city === "string" ? body.city.trim().slice(0, 100) : "",
      state: typeof body.state === "string" ? body.state.trim().slice(0, 100) : "",
      course,
      subject: typeof body.subject === "string" ? body.subject.trim().slice(0, 200) : "",
      message: typeof body.message === "string" ? body.message.trim().slice(0, 5000) : "",
    });

    return NextResponse.json({ inquiry }, { status: 201 });
  } catch (err) {
    console.error("Contact form submission failed:", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

export async function GET(req) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(searchParams.get("limit") || "20", 10) || 20));
    const search = (searchParams.get("search") || "").trim().slice(0, 100);
    const course = searchParams.get("course");
    const status = searchParams.get("status");

    const query = {};
    if (course) query.course = course;
    if (status) query.status = status;
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      query.$or = [
        { fullName: { $regex: escaped, $options: "i" } },
        { email: { $regex: escaped, $options: "i" } },
        { mobile: { $regex: escaped, $options: "i" } },
      ];
    }

    const total = await ContactInquiry.countDocuments(query);
    const items = await ContactInquiry.find(query).sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(limit).lean();

    return NextResponse.json({ items, pagination: { page, pages: Math.ceil(total / limit) || 1, total } });
  } catch (err) {
    console.error("Fetching contact inquiries failed:", err);
    return NextResponse.json({ error: "Could not load inquiries." }, { status: 500 });
  }
}
