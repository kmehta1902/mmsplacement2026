import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { getAuth } from "@/lib/permissions";
import { SUPER_ADMINS } from "@/lib/constants";
import User from "@/models/User";

export const dynamic = "force-dynamic";

// Any admin can see who the admins are.
export async function GET() {
  try {
    const auth = await getAuth();
    if (!auth?.isAdmin) return NextResponse.json({ error: "Admins only." }, { status: 403 });
    const rows = await User.find({ role: "admin" }).select("username name canEditCompanies createdAt").sort({ createdAt: 1 }).lean();
    const admins = rows.map((a) => ({ ...a, isSuper: SUPER_ADMINS.includes(a.username) }));
    return NextResponse.json({ admins });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// Only super admins can add admins: create a new account, or promote an existing username.
export async function POST(req) {
  try {
    const auth = await getAuth();
    if (!auth?.isSuper) return NextResponse.json({ error: "Only a super admin can add admins." }, { status: 403 });

    const { name, username, password, canEditCompanies } = await req.json();
    const uname = String(username || "").trim().toLowerCase();
    if (!/^[a-z0-9_.]{3,30}$/.test(uname))
      return NextResponse.json({ error: "Username must be 3 to 30 characters: letters, numbers, dot or underscore." }, { status: 400 });

    await connectDB();
    const existing = await User.findOne({ username: uname });
    if (existing) {
      existing.role = "admin";
      existing.canEditCompanies = canEditCompanies === true;
      await existing.save();
      return NextResponse.json({ ok: true, promoted: true });
    }
    if (typeof password !== "string" || password.length < 8)
      return NextResponse.json({ error: "Set a password of at least 8 characters." }, { status: 400 });

    await User.create({
      username: uname,
      name: String(name || "").trim().slice(0, 80),
      passwordHash: await bcrypt.hash(password, 12),
      role: "admin",
      canEditCompanies: canEditCompanies === true,
    });
    return NextResponse.json({ ok: true, promoted: false });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
