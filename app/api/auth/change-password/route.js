import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { getAuth } from "@/lib/permissions";
import User from "@/models/User";

const KEEP = 5; // how many previous passwords are remembered and blocked from reuse

export async function POST(req) {
  try {
    const auth = await getAuth();
    if (!auth?.isAdmin) return NextResponse.json({ error: "Admins only." }, { status: 403 });

    const { currentPassword, newPassword } = await req.json();
    if (typeof newPassword !== "string" || newPassword.length < 8)
      return NextResponse.json({ error: "The new password must be at least 8 characters." }, { status: 400 });

    await connectDB();
    const user = await User.findById(auth.id);
    if (!user || !(await bcrypt.compare(String(currentPassword || ""), user.passwordHash)))
      return NextResponse.json({ error: "Your current password is wrong." }, { status: 401 });

    for (const h of [user.passwordHash, ...user.passwordHistory]) {
      if (await bcrypt.compare(newPassword, h))
        return NextResponse.json({ error: `You have used that password before. Pick one that is not among your last ${KEEP} passwords.` }, { status: 400 });
    }

    user.passwordHistory = [...user.passwordHistory, user.passwordHash].slice(-KEEP);
    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
