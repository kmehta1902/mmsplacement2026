import { connectDB } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { SUPER_ADMINS } from "@/lib/constants";
import User from "@/models/User";

export async function getAuth() {
  let s = null;
  try {
    s = await getSession();
  } catch {
    return null;
  }
  if (!s) return null;
  await connectDB();
  const u = await User.findById(s.uid).select("username name role canEditCompanies").lean();
  if (!u) return null;
  const isAdmin = u.role === "admin";
  const isSuper = isAdmin && SUPER_ADMINS.includes(u.username);
  return {
    id: String(u._id),
    username: u.username,
    name: u.name || u.username,
    role: u.role,
    isAdmin,
    isSuper,
    canEdit: isAdmin && (isSuper || !!u.canEditCompanies),
  };
}

export const publicUser = (a) =>
  a ? { username: a.username, name: a.name, role: a.role, isSuper: a.isSuper, canEdit: a.canEdit } : null;
