/**
 * Order-service and menu-service send UTC timestamps without a zone ("2026-12-19 18:34:21", mysql2 dateStrings),
 * and a browser reads a zone-less date-time as its own local time. Mark those as UTC; anything with a zone
 * (an ISO string ending in Z or an offset, as user-service sends) is left as it is.
 */
const ZONELESS = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)$/;
export const parseApiDate = (value: string) => {
  const m = ZONELESS.exec(value.trim());
  return new Date(m ? `${m[1]}T${m[2]}Z` : value);
};

/** Business time is Sri Lanka, whatever the browser's timezone. */
export const formatDate = (iso: string) =>
  parseApiDate(iso).toLocaleDateString("en-LK", { timeZone: "Asia/Colombo", day: "numeric", month: "short", year: "numeric" });

export const formatDateTime = (iso: string) =>
  parseApiDate(iso).toLocaleString("en-LK", { timeZone: "Asia/Colombo", dateStyle: "medium", timeStyle: "short" });

/** A clock time (such as "updated at") in Sri Lanka. */
export const formatTime = (d: Date) => d.toLocaleTimeString("en-LK", { timeZone: "Asia/Colombo" });

/** Today as YYYY-MM-DD in Sri Lanka, never the browser day. */
export const colomboToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });

/** A YYYY-MM-DD day shifted by `n` days (pure calendar arithmetic, no timezone involved). */
export const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
