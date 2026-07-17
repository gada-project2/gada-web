export type ClassValue = string | false | null | undefined;
export function cn(...parts: ClassValue[]): string { return parts.filter(Boolean).join(" "); }
export function formatNaira(kobo: number): string {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(Math.round(kobo) / 100);
}

const TZ = "Africa/Lagos";

/** "Sat, 14 Jun 2026 · 7:00 PM" — stable across server/client via a fixed timezone. */
export function formatEventDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const date = new Intl.DateTimeFormat("en-NG", {
    weekday: "short", day: "2-digit", month: "short", year: "numeric", timeZone: TZ,
  }).format(d);
  const time = new Intl.DateTimeFormat("en-NG", {
    hour: "numeric", minute: "2-digit", hour12: true, timeZone: TZ,
  }).format(d);
  return `${date} · ${time}`;
}

/** "Sat, 14 Jun" — compact form for cards. */
export function formatEventDateShort(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-NG", {
    weekday: "short", day: "2-digit", month: "short", timeZone: TZ,
  }).format(d);
}

/**
 * "3d ago" — compact relative time, falling back to an absolute date past a
 * month. Uses Date.now(); render inside `suppressHydrationWarning` since the
 * server and client clocks differ by a beat.
 */
export function timeAgo(iso: string): string {
  const ms = new Date(iso).getTime();
  if (Number.isNaN(ms)) return "";
  const secs = Math.round((Date.now() - ms) / 1000);
  if (secs < 45) return "just now";
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.round(days / 7)}w ago`;
  return formatEventDateShort(iso);
}
