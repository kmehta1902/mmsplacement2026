import Opportunity from "@/models/Opportunity";
import Application from "@/models/Application";
import { todayIST } from "@/lib/format";

// Permanently deletes every opportunity whose placement process date is before today (India date),
// together with the students' application records for it. Opportunities with no date ("To be decided")
// are never touched. Runs on every dashboard/admin load, so nothing stale is ever shown.
export async function deleteFinishedOpportunities() {
  const today = todayIST();
  const expired = await Opportunity.find({ placementDate: { $gt: "", $lt: today } }).select("_id").lean();
  if (expired.length === 0) return 0;
  const ids = expired.map((o) => o._id);
  await Application.deleteMany({ opportunity: { $in: ids } });
  await Opportunity.deleteMany({ _id: { $in: ids } });
  return ids.length;
}
