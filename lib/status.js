// Works out a student's application status for one opportunity.
// eLearn is always required. The Google Form is required only when the admin says so.
export function getStatus(opp, mine) {
  const needsForm = !!opp.requiresForm;
  const elearn = !!mine?.elearnApplied;
  const form = !!mine?.formApplied;
  const total = needsForm ? 2 : 1;
  const done = (elearn ? 1 : 0) + (needsForm && form ? 1 : 0);
  const missing = [];
  if (!elearn) missing.push("eLearn");
  if (needsForm && !form) missing.push("Google Form");

  if (done === total) return { key: "applied", label: "Applied", done, total };
  if (done > 0) return { key: "partial", label: `Pending: ${missing.join(" and ")}`, done, total };
  return { key: "none", label: "Not applied yet", done, total };
}
