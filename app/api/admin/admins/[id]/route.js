import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getAuth } from "@/lib/permissions";
import { SUPER_ADMINS } from "@/lib/constants";
import User from "@/models/User";

async function loadTarget(params) {
  const auth = await getAuth();
  if (!auth?.isSuper)
    return { res: NextResponse.json({ error: "Only a super admin can do this." }, { status: 403 }) };
  if (!mongoose.isValidObjectId(params.id))
    return { res: NextResponse.json({ error: "Invalid id." }, { status: 400 }) };
  const target = await User.findById(params.id);
  if (!target || target.role !== "admin")
    return { res: NextResponse.json({ error: "Admin not found." }, { status: 404 }) };
  if (SUPER_ADMINS.includes(target.username))
    return { res: NextResponse.json({ error: "Super admins cannot be changed here." }, { status: 400 }) };
  return { auth, target };
}

// Approve or revoke "can add, edit and delete companies".
export async function PATCH(req, { params }) {
  try {
    await connectDB();
    const r = await loadTarget(params);
    if (r.res) return r.res;
    const { canEditCompanies } = await req.json();
    if (typeof canEditCompanies !== "boolean") return NextResponse.json({ error: "Invalid value." }, { status: 400 });
    r.target.canEditCompanies = canEditCompanies;
    await r.target.save();
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// Remove admin access. The account stays, as a normal student account.
export async function DELETE(_req, { params }) {
  try {
    await connectDB();
    const r = await loadTarget(params);
    if (r.res) return r.res;
    r.target.role = "student";
    r.target.canEditCompanies = false;
    await r.target.save();
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
