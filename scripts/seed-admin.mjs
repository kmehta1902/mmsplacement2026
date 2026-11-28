// Creates (or promotes) the FIRST admin. Usage:
//   npm run seed:admin -- <username> <password> "Full Name"
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const [, , usernameArg, password, ...nameParts] = process.argv;
if (!usernameArg || !password || password.length < 6) {
  console.error('Usage: npm run seed:admin -- <username> <password (min 6 chars)> "Full Name"');
  process.exit(1);
}
if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI missing. Create .env.local first (see .env.example).");
  process.exit(1);
}

const User =
  mongoose.models.User ||
  mongoose.model(
    "User",
    new mongoose.Schema(
      {
        username: { type: String, required: true, unique: true, lowercase: true, trim: true },
        name: { type: String, default: "" },
        passwordHash: { type: String, required: true },
        passwordHistory: { type: [String], default: [] },
        role: { type: String, enum: ["student", "admin"], default: "student" },
        canEditCompanies: { type: Boolean, default: false },
      },
      { timestamps: true }
    )
  );

await mongoose.connect(process.env.MONGODB_URI);
const username = usernameArg.toLowerCase();
const passwordHash = await bcrypt.hash(password, 12);
const name = nameParts.join(" ") || username;
await User.findOneAndUpdate({ username }, { $set: { passwordHash, role: "admin", name, canEditCompanies: true } }, { upsert: true, new: true });
console.log(`Admin "${username}" is ready. You can sign in at /login`);
await mongoose.disconnect();
