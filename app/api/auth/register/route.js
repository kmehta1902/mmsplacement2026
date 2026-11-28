import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { createSession } from "@/lib/auth";
import User from "@/models/User";
import { SUPER_ADMINS } from "@/lib/constants";

export async function POST(req) {
  try {
    const { name, username, password } = await req.json();
    const uname = String(username || "").trim().toLowerCase();
    if (!/^[a-z0-9_.]{3,30}$/.test(uname))
      return NextResponse.json({ error: "Username must be 3 to 30 characters: letters, numbers, dot or underscore." }, { status: 400 });
    if (typeof password !== "string" || password.length < 6)
      return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });

    if (SUPER_ADMINS.includes(uname))
      return NextResponse.json({ error: "That username is reserved. Choose another." }, { status: 403 });

    await connectDB();
    if (await User.findOne({ username: uname }))
      return NextResponse.json({ error: "That username is taken. Try another." }, { status: 409 });

    const user = await User.create({
      username: uname,
      name: String(name || "").trim().slice(0, 80),
      passwordHash: await bcrypt.hash(password, 12),
      role: "student", // self-signup is always a student
    });
    await createSession(user);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
