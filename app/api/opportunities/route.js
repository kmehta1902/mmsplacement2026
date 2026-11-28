import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getAuth, publicUser } from "@/lib/permissions";
import { parseOpportunity } from "@/lib/validate";
import { resolveCommittee } from "@/lib/committee";
import { deleteFinishedOpportunities } from "@/lib/cleanup";
import Opportunity from "@/models/Opportunity";
import Application from "@/models/Application";
import "@/models/Committee";

export const dynamic = "force-dynamic";

// Public: every opportunity sorted by deadline (nearest first).
// The page splits them into live and past using the visitor's clock.
export async function GET() {
  try {
    await connectDB();
    await deleteFinishedOpportunities(); // auto-delete companies whose placement date has passed
    const auth = await getAuth();

    // The handling course and its contacts are admin-only (any admin, approved to edit or not).
    // For everyone else the field is removed in the database query itself.
    const query = Opportunity.find().sort({ deadline: 1 });
    const items = await (auth?.isAdmin ? query.populate("handlingCommittee") : query.select("-handlingCommittee")).lean();

    const mine = {};
    let stats = null;
    if (auth) {
      const apps = await Application.find({ user: auth.id }).lean();
      for (const a of apps)
        mine[String(a.opportunity)] = { elearnApplied: a.elearnApplied, formApplied: a.formApplied };

      if (auth.isAdmin) {
        const rows = await Application.aggregate([
          {
            $group: {
              _id: "$opportunity",
              elearn: { $sum: { $cond: ["$elearnApplied", 1, 0] } },
              form: { $sum: { $cond: ["$formApplied", 1, 0] } },
            },
          },
        ]);
        stats = {};
        for (const r of rows) stats[String(r._id)] = { elearn: r.elearn, form: r.form };
      }
    }

    return NextResponse.json({
      items,
      mine,
      stats,
      elearnUrl: process.env.ELEARN_URL || "",
      user: publicUser(auth),
    });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const auth = await getAuth();
    if (!auth?.canEdit)
      return NextResponse.json({ error: "You are not approved to add companies. Ask a super admin for access." }, { status: 403 });

    const { data, error } = parseOpportunity(await req.json());
    if (error) return NextResponse.json({ error }, { status: 400 });

    await connectDB();
    const ref = await resolveCommittee(data.handlingCommittee);
    if (ref.error) return NextResponse.json({ error: ref.error }, { status: 400 });
    data.handlingCommittee = ref.value;
    const created = await Opportunity.create({ ...data, createdBy: auth.id });
    return NextResponse.json({ ok: true, id: created._id });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
