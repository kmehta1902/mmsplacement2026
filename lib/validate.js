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
  const handlingCommittee = str(b.handlingCommittee);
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
    data: { company, role, stipend, deadline, specialisations, requiresForm, applyLink, elearnLink, description, placementDate, handlingCommittee },
  };
}

const phoneRe = /^\+?\d[\d\s-]{6,17}$/;

export function parseCommittee(b = {}) {
  const str = (v) => (typeof v === "string" ? v.trim() : "");
  const d = {
    course: str(b.course),
    psecName: str(b.psecName),
    psecContact: str(b.psecContact),
    depPsec1Name: str(b.depPsec1Name),
    depPsec1Contact: str(b.depPsec1Contact),
    depPsec2Name: str(b.depPsec2Name),
    depPsec2Contact: str(b.depPsec2Contact),
  };
  if (!d.course || d.course.length > 80) return { error: "Enter the course name (up to 80 characters)." };
  if (!d.psecName || d.psecName.length > 80) return { error: "Enter the PSEC name." };
  if (!phoneRe.test(d.psecContact)) return { error: "Enter a valid contact number for the PSEC." };
  for (const n of [1, 2]) {
    const name = d[`depPsec${n}Name`];
    const phone = d[`depPsec${n}Contact`];
    if (name || phone) {
      if (!name || !phone) return { error: `Fill both name and number for DepPSec-${n}, or leave both empty.` };
      if (name.length > 80 || !phoneRe.test(phone)) return { error: `Enter a valid name and number for DepPSec-${n}.` };
    }
  }
  return { data: d };
}
