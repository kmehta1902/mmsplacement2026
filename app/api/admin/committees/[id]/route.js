import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { parseCommittee } from "@/lib/validate";
import Committee from "@/models/Committee";
import Opportunity from "@/models/Opportunity";

async function guard(params) {
  const s = await getSession();
  if (!s || s.role !== "admin") return NextResponse.json({ error: "Admins only." }, { status: 403 });
  if (!mongoose.isValidObjectId(params.id)) return NextResponse.json({ error: "Invalid id." }, { status: 400 });
  return null;
}

export async function PUT(req, { params }) {
  try {
    const denied = await guard(params);
    if (denied) return denied;
    const { data, error } = parseCommittee(await req.json());
    if (error) return NextResponse.json({ error }, { status: 400 });
    await connectDB();
    const updated = await Committee.findByIdAndUpdate(params.id, { $set: data }, { new: true });
    if (!updated) return NextResponse.json({ error: "Committee not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e.code === 11000) return NextResponse.json({ error: "Another committee already uses that course name." }, { status: 409 });
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(_req, { params }) {
  try {
    const denied = await guard(params);
    if (denied) return denied;
    await connectDB();
    await Committee.findByIdAndDelete(params.id);
    await Opportunity.updateMany({ handlingCommittee: params.id }, { $set: { handlingCommittee: null } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
