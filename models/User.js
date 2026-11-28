import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, trim: true, default: "" },
    passwordHash: { type: String, required: true },
    passwordHistory: { type: [String], default: [] }, // hashes of the last few previous passwords
    role: { type: String, enum: ["student", "admin"], default: "student" },
    canEditCompanies: { type: Boolean, default: false }, // set by a super admin
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model("User", UserSchema);
