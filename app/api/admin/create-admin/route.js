import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { getSession } from "@/lib/auth";
import User from "@/models/User";

export const dynamic = "force-dynamic";

async function requireAdmin() {
  const s = await getSession();
  return s && s.role === "admin" ? s : null;
}

export async function GET() {
  try {
    if (!(await requireAdmin())) return NextResponse.json({ error: "Admins only." }, { status: 403 });
    await connectDB();
    const admins = await User.find({ role: "admin" }).select("username name createdAt").sort({ createdAt: 1 }).lean();
    return NextResponse.json({ admins });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// Create a new admin, or promote an existing student account by username.
export async function POST(req) {
  try {
    if (!(await requireAdmin())) return NextResponse.json({ error: "Admins only." }, { status: 403 });
    const { name, username, password } = await req.json();
    const uname = String(username || "").trim().toLowerCase();
    if (!/^[a-z0-9_.]{3,30}$/.test(uname))
      return NextResponse.json({ error: "Username must be 3 to 30 characters: letters, numbers, dot or underscore." }, { status: 400 });

    await connectDB();
    const existing = await User.findOne({ username: uname });
    if (existing) {
      existing.role = "admin";
      await existing.save();
      return NextResponse.json({ ok: true, promoted: true });
    }
    if (typeof password !== "string" || password.length < 6)
      return NextResponse.json({ error: "Set a password of at least 6 characters." }, { status: 400 });

    await User.create({
      username: uname,
      name: String(name || "").trim().slice(0, 80),
      passwordHash: await bcrypt.hash(password, 12),
      role: "admin",
    });
    return NextResponse.json({ ok: true, promoted: false });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
