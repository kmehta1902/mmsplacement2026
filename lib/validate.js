import { SPECIALISATIONS } from "./constants";
import { todayIST } from "./format";

function isUrl(v) {
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export function parseOpportunity(b = {}) {
  const str = (v) => (typeof v === "string" ? v.trim() : "");
  const company = str(b.company);
  const role = str(b.role);
  const stipend = str(b.stipend);
  const applyLink = str(b.applyLink);
  const elearnLink = str(b.elearnLink);
  const description = str(b.description);
  const placementDate = str(b.placementDate);
  const requiresForm = b.requiresForm === true;
  const deadline = new Date(b.deadline);
  const specialisations = Array.isArray(b.specialisations)
    ? b.specialisations.filter((s) => SPECIALISATIONS.includes(s))
    : [];

  if (!company || company.length > 120) return { error: "Enter the company name (up to 120 characters)." };
  if (role.length > 120) return { error: "Role is too long (max 120 characters)." };
  if (!stipend || stipend.length > 60) return { error: "Enter the stipend, for example ₹25,000 per month." };
  if (!b.deadline || isNaN(deadline.getTime())) return { error: "Pick a valid deadline date and time." };
  if (specialisations.length === 0) return { error: "Select at least one specialisation." };
  if (requiresForm && !applyLink) return { error: "Add the Google Form link, since you marked it as required." };
  if (applyLink && !isUrl(applyLink)) return { error: "The apply link must start with http:// or https://" };
  if (elearnLink && !isUrl(elearnLink)) return { error: "The eLearn link must start with http:// or https://" };
  if (placementDate && (!/^\d{4}-\d{2}-\d{2}$/.test(placementDate) || isNaN(new Date(placementDate).getTime())))
    return { error: "Pick a valid placement process date, or leave it empty for To be decided." };
  if (placementDate && placementDate < todayIST())
    return { error: "That placement date is in the past. Companies are deleted automatically once their placement date passes." };
  if (description.length > 1500) return { error: "Description is too long (max 1500 characters)." };

  return {
    data: { company, role, stipend, deadline, specialisations, requiresForm, applyLink, elearnLink, description, placementDate },
  };
}
