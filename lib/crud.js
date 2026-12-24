import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/requireAdmin";

// Every method here is admin-only; public pages read the database directly.
export function crud(Model, clean = (d) => d) {
  const run = (fn) => async (req, ctx) => {
    const denied = await requireAdmin();
    if (denied) return denied;
    try {
      await dbConnect();
      return NextResponse.json(await fn(req, (await ctx?.params)?.id));
    } catch (e) {
      const error = e.code === 11000 ? "This slug is already used." : e.message;
      return NextResponse.json({ error }, { status: 400 });
    }
  };
  return {
    GET: run(() => Model.find().sort({ createdAt: -1 }).lean()),
    POST: run(async (req) => Model.create(clean(await req.json()))),
    PUT: run(async (req, id) => Model.findByIdAndUpdate(id, clean(await req.json()), { runValidators: true, returnDocument: "after" })),
    DELETE: run((req, id) => Model.findByIdAndDelete(id)),
  };
}
