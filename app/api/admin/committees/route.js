import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { parseCommittee } from "@/lib/validate";
import Committee from "@/models/Committee";

export const dynamic = "force-dynamic";

const deny = () => NextResponse.json({ error: "Admins only." }, { status: 403 });
async function isAdmin() {
  const s = await getSession();
  return !!s && s.role === "admin";
}

export async function GET() {
  try {
    if (!(await isAdmin())) return deny();
    await connectDB();
    return NextResponse.json({ committees: await Committee.find().sort({ course: 1 }).lean() });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    if (!(await isAdmin())) return deny();
    const { data, error } = parseCommittee(await req.json());
    if (error) return NextResponse.json({ error }, { status: 400 });
    await connectDB();
    await Committee.create(data);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e.code === 11000) return NextResponse.json({ error: "That course already has a committee entry. Edit it instead." }, { status: 409 });
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
