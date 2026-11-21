const TZ = "Asia/Kolkata";
const f = (d, o) => new Date(d).toLocaleString("en-IN", { timeZone: TZ, ...o });

export const fmtDateTime = (d) =>
  f(d, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });
export const dayOf = (d) => f(d, { day: "2-digit" });
export const monthOf = (d) => f(d, { month: "short" });
export const timeOf = (d) => f(d, { hour: "numeric", minute: "2-digit", hour12: true });

export function timeLeft(deadline, now = Date.now()) {
  const ms = new Date(deadline).getTime() - now;
  if (ms <= 0) return { text: "Closed", urgent: false, closed: true };
  const mins = Math.floor(ms / 60000);
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  const text = d >= 1 ? `${d}d ${h}h left` : h >= 1 ? `${h}h ${m}m left` : `${m}m left`;
  return { text, urgent: ms < 48 * 3600 * 1000, closed: false };
}

// ISO string -> value for <input type="datetime-local"> in the browser's timezone
export function toLocalInput(iso) {
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

// Placement dates are stored as "YYYY-MM-DD" (India date). A process counts as pending until that day ends.
export const todayIST = (now = Date.now()) => new Date(now).toLocaleDateString("en-CA", { timeZone: TZ });
const dayDate = (s) => new Date(`${s}T00:00:00+05:30`);
export const fmtDay = (s) =>
  dayDate(s).toLocaleDateString("en-IN", { timeZone: TZ, weekday: "short", day: "numeric", month: "short", year: "numeric" });
export const dayNum = (s) => dayDate(s).toLocaleString("en-IN", { timeZone: TZ, day: "2-digit" });
export const monthStr = (s) => dayDate(s).toLocaleString("en-IN", { timeZone: TZ, month: "short" });
