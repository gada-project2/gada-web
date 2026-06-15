// Calendar date math without a date library. Day-bucketing and all display
// labels are pinned to Africa/Lagos (West Africa Time, UTC+1, no DST) via
// explicit `timeZone` formatters, so results are identical regardless of the
// server's or browser's own timezone. Ymd arithmetic uses Date.UTC purely
// numerically (timezone-independent).

export type Ymd = { y: number; m: number; d: number }; // m is 0-indexed

const TZ = "Africa/Lagos";
const OFFSET_MS = 60 * 60 * 1000; // WAT = UTC+1, fixed year-round
const pad = (n: number) => String(n).padStart(2, "0");

// "YYYY-MM-DD" in Lagos — used both as a URL value and a day-bucket key.
const keyFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
export function keyOf(date: Date): string {
  return keyFmt.format(date);
}

export function ymdKey(ymd: Ymd): string {
  return `${ymd.y}-${pad(ymd.m + 1)}-${pad(ymd.d)}`;
}

export function parseYmd(s: string | undefined | null): Ymd | null {
  if (!s) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const y = +m[1], mo = +m[2] - 1, d = +m[3];
  if (mo < 0 || mo > 11 || d < 1 || d > 31) return null;
  return { y, m: mo, d };
}

export function todayYmd(): Ymd {
  return parseYmd(keyOf(new Date()))!;
}

// UTC instants bracketing a Lagos calendar day — for dateFrom/dateTo queries.
export function dayStartUtc(ymd: Ymd): Date {
  return new Date(Date.UTC(ymd.y, ymd.m, ymd.d, 0, 0, 0, 0) - OFFSET_MS);
}
export function dayEndUtc(ymd: Ymd): Date {
  return new Date(Date.UTC(ymd.y, ymd.m, ymd.d, 23, 59, 59, 999) - OFFSET_MS);
}

export function addDays(ymd: Ymd, n: number): Ymd {
  const dt = new Date(Date.UTC(ymd.y, ymd.m, ymd.d) + n * 86400000);
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth(), d: dt.getUTCDate() };
}
export function addMonths(ymd: Ymd, n: number): Ymd {
  const dt = new Date(Date.UTC(ymd.y, ymd.m + n, 1));
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth(), d: 1 };
}

export function sameYmd(a: Ymd, b: Ymd): boolean {
  return a.y === b.y && a.m === b.m && a.d === b.d;
}

// 0 = Monday … 6 = Sunday (weeks start Monday).
function weekdayMon(ymd: Ymd): number {
  return (new Date(Date.UTC(ymd.y, ymd.m, ymd.d)).getUTCDay() + 6) % 7;
}
export function startOfWeek(ymd: Ymd): Ymd {
  return addDays(ymd, -weekdayMon(ymd));
}
export function weekDays(ymd: Ymd): Ymd[] {
  const s = startOfWeek(ymd);
  return Array.from({ length: 7 }, (_, i) => addDays(s, i));
}
// 42 cells (6 weeks) covering the month that contains `ymd`, Monday-aligned.
export function monthGrid(ymd: Ymd): Ymd[] {
  const gridStart = startOfWeek({ y: ymd.y, m: ymd.m, d: 1 });
  return Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
}

// ── Display labels (all timezone-pinned) ─────────────────────────────────────
// Noon UTC of the day formats to the same calendar date in Lagos.
function noon(ymd: Ymd): Date {
  return new Date(Date.UTC(ymd.y, ymd.m, ymd.d, 12, 0, 0));
}
const monthYearFmt = new Intl.DateTimeFormat("en-NG", { timeZone: TZ, month: "long", year: "numeric" });
const dayFullFmt = new Intl.DateTimeFormat("en-NG", { timeZone: TZ, weekday: "short", day: "numeric", month: "short", year: "numeric" });
const dMonFmt = new Intl.DateTimeFormat("en-NG", { timeZone: TZ, day: "numeric", month: "short" });
const dMonYearFmt = new Intl.DateTimeFormat("en-NG", { timeZone: TZ, day: "numeric", month: "short", year: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-NG", { timeZone: TZ, hour: "numeric", minute: "2-digit", hour12: true });

export function monthTitle(ymd: Ymd): string { return monthYearFmt.format(noon(ymd)); }
export function dayTitle(ymd: Ymd): string { return dayFullFmt.format(noon(ymd)); }
export function rangeTitle(a: Ymd, b: Ymd): string {
  return `${dMonFmt.format(noon(a))} – ${dMonYearFmt.format(noon(b))}`;
}
export function eventTime(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : timeFmt.format(d);
}
export const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
