import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const s = await getSession();
    return NextResponse.json({
      user: s ? { username: s.username, name: s.name, role: s.role } : null,
    });
  } catch {
    return NextResponse.json({ user: null });
  }
}
