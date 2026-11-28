import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { parseOpportunity } from "@/lib/validate";
import Opportunity from "@/models/Opportunity";
import Application from "@/models/Application";
import { resolveCommittee } from "@/lib/committee";

async function guard(params) {
  const session = await getSession();
  if (!session || session.role !== "admin")
    return { res: NextResponse.json({ error: "Only admins can do this." }, { status: 403 }) };
  if (!mongoose.isValidObjectId(params.id))
    return { res: NextResponse.json({ error: "Invalid opportunity id." }, { status: 400 }) };
  return {};
}

export async function PUT(req, { params }) {
  try {
    const g = await guard(params);
    if (g.res) return g.res;
    const { data, error } = parseOpportunity(await req.json());
    if (error) return NextResponse.json({ error }, { status: 400 });
    await connectDB();
    const ref = await resolveCommittee(data.handlingCommittee);
    if (ref.error) return NextResponse.json({ error: ref.error }, { status: 400 });
    data.handlingCommittee = ref.value;
    const updated = await Opportunity.findByIdAndUpdate(params.id, { $set: data }, { new: true });
    if (!updated) return NextResponse.json({ error: "Opportunity not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(_req, { params }) {
  try {
    const g = await guard(params);
    if (g.res) return g.res;
    await connectDB();
    await Opportunity.findByIdAndDelete(params.id);
    await Application.deleteMany({ opportunity: params.id });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
