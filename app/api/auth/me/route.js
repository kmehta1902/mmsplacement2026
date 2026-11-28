import { NextResponse } from "next/server";
import { getAuth, publicUser } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({ user: publicUser(await getAuth()) });
  } catch {
    return NextResponse.json({ user: null });
  }
}
