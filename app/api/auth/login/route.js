import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { createSession } from "@/lib/auth";
import User from "@/models/User";

export async function POST(req) {
  try {
    const { username, password } = await req.json();
    await connectDB();
    const user = await User.findOne({ username: String(username || "").trim().toLowerCase() });
    const ok = user && (await bcrypt.compare(String(password || ""), user.passwordHash));
    if (!ok) return NextResponse.json({ error: "Wrong username or password." }, { status: 401 });
    await createSession(user);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
