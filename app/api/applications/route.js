import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getSession } from "@/lib/auth";
import Application from "@/models/Application";
import Opportunity from "@/models/Opportunity";

// A signed-in user ticks "I applied on eLearn" / "I submitted the Google Form".
export async function POST(req) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Sign in to track applications." }, { status: 401 });

    const { opportunityId, elearnApplied, formApplied } = await req.json();
    if (!mongoose.isValidObjectId(opportunityId))
      return NextResponse.json({ error: "Invalid opportunity." }, { status: 400 });

    const set = {};
    if (typeof elearnApplied === "boolean") set.elearnApplied = elearnApplied;
    if (typeof formApplied === "boolean") set.formApplied = formApplied;

    await connectDB();
    if (!(await Opportunity.exists({ _id: opportunityId })))
      return NextResponse.json({ error: "Opportunity not found." }, { status: 404 });

    const app = await Application.findOneAndUpdate(
      { user: session.uid, opportunity: opportunityId },
      { $set: set },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    return NextResponse.json({ ok: true, elearnApplied: app.elearnApplied, formApplied: app.formApplied });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
