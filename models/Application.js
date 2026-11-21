import mongoose from "mongoose";

const ApplicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    opportunity: { type: mongoose.Schema.Types.ObjectId, ref: "Opportunity", required: true },
    elearnApplied: { type: Boolean, default: false },
    formApplied: { type: Boolean, default: false },
  },
  { timestamps: true }
);
ApplicationSchema.index({ user: 1, opportunity: 1 }, { unique: true });

export default mongoose.models.Application || mongoose.model("Application", ApplicationSchema);
