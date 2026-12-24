import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/requireAdmin";
import { saveUploadedFile } from "@/lib/upload";
export async function POST(req) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const file = (await req.formData()).get("file");
    return NextResponse.json({ url: await saveUploadedFile(file, "image") });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
