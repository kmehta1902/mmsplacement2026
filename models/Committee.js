import mongoose from "mongoose";

const CommitteeSchema = new mongoose.Schema(
  {
    course: { type: String, required: true, unique: true, trim: true },
    psecName: { type: String, required: true, trim: true },
    psecContact: { type: String, required: true, trim: true },
    depPsec1Name: { type: String, trim: true, default: "" },
    depPsec1Contact: { type: String, trim: true, default: "" },
    depPsec2Name: { type: String, trim: true, default: "" },
    depPsec2Contact: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.Committee || mongoose.model("Committee", CommitteeSchema);
