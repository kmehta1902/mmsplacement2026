import mongoose from "mongoose";

const OpportunitySchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true },
    role: { type: String, trim: true, default: "" },
    stipend: { type: String, required: true, trim: true },
    deadline: { type: Date, required: true, index: true },
    specialisations: { type: [String], default: [] },
    requiresForm: { type: Boolean, default: false }, // true = eLearn AND Google Form; false = eLearn only
    applyLink: { type: String, trim: true, default: "" }, // Google Form link
    elearnLink: { type: String, trim: true, default: "" }, // optional override of the default eLearn URL
    description: { type: String, trim: true, default: "" },
    placementDate: { type: String, default: "" }, // "YYYY-MM-DD" (IST). Empty = to be decided
    handlingCommittee: { type: mongoose.Schema.Types.ObjectId, ref: "Committee", default: null }, // admin-only
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.models.Opportunity || mongoose.model("Opportunity", OpportunitySchema);
