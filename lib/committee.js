import mongoose from "mongoose";
import Committee from "@/models/Committee";

// Checks the course chosen for an opportunity exists. Empty means "not assigned".
export async function resolveCommittee(id) {
  if (!id) return { value: null };
  if (!mongoose.isValidObjectId(id) || !(await Committee.exists({ _id: id })))
    return { error: "The selected course was not found. Add it under the Committees tab first." };
  return { value: id };
}
