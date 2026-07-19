import Link from "next/link";
import type { Gadaring } from "@/lib/api/types";
import {
  type Ymd, ymdKey, sameYmd, eventTime, WEEKDAY_LABELS, dayTitle,
} from "@/lib/calendar/date";
import { type Rel, REL_STYLE, sortByStart } from "./relationship";
import { cn } from "@/lib/utils";

type RelMap = Map<string, Rel>;
const relFor = (g: Gadaring, rels: RelMap): Rel => rels.get(g.id) ?? "discoverable";

// ── Event chip → links to the event detail page ──────────────────────────────
function GadaringChip({ event, rel, withTime }: { event: Gadaring; rel: Rel; withTime?: boolean }) {
  const s = REL_STYLE[rel];
  return (
    <Link
      href={`/events/${event.id}`}
      title={event.name}
      className={cn(
        "flex items-center gap-1.5 rounded-[6px] px-1.5 py-1 text-xs text-ink outline-none transition-colors hover:brightness-95 focus-visible:ring-2 focus-visible:ring-brand/40",
        s.chip,
      )}
    >
      <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", s.dot)} aria-hidden />
      {withTime && <span className="shrink-0 tabular-nums text-muted">{eventTime(event.startDate)}</span>}
      <span className="min-w-0 flex-1 truncate font-medium">{event.name}</span>
    </Link>
  );
}

// ── Month ─────────────────────────────────────────────────────────────────────
export function MonthView({
  grid, month, byDay, rels, today,
}: {
  grid: Ymd[]; month: number; byDay: Map<string, Gadaring[]>; rels: RelMap; today: Ymd;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-hairline bg-surface">
      <div className="grid grid-cols-7 border-b border-hairline bg-page/60">
        {WEEKDAY_LABELS.map((w) => (
          <div key={w} className="px-1 py-2 text-center text-[11px] font-semibold uppercase tracking-wide text-faint">
            <span className="sm:hidden">{w[0]}</span>
            <span className="hidden sm:inline">{w}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {grid.map((day) => {
          const key = ymdKey(day);
          const events = sortByStart(byDay.get(key) ?? []);
          const outside = day.m !== month;
          const isToday = sameYmd(day, today);
          return (
            <div
              key={key}
              className={cn(
                "min-h-[4.5rem] min-w-0 border-b border-r border-hairline p-1 last:border-r-0 sm:min-h-[7rem]",
                outside && "bg-page/40",
              )}
            >
              <div className="mb-1 flex justify-end">
                <span
                  className={cn(
                    "grid h-6 w-6 place-items-center rounded-full text-xs",
                    isToday ? "bg-brand font-semibold text-white" : outside ? "text-faint" : "text-muted",
                  )}
                >
                  {day.d}
                </span>
              </div>

              {/* Mobile: coloured dots only, so the 7-col grid stays uncramped. */}
              {events.length > 0 && (
                <div className="flex flex-wrap gap-1 px-0.5 sm:hidden">
                  {events.slice(0, 4).map((e) => (
                    <Link key={e.id} href={`/events/${e.id}`} aria-label={e.name} className="block">
                      <span className={cn("block h-1.5 w-1.5 rounded-full", REL_STYLE[relFor(e, rels)].dot)} />
                    </Link>
                  ))}
                </div>
              )}

              {/* sm+ : full chips, capped with a "+N more" link to the day view. */}
              <div className="hidden flex-col gap-1 sm:flex">
                {events.slice(0, 3).map((e) => (
                  <GadaringChip key={e.id} event={e} rel={relFor(e, rels)} />
                ))}
                {events.length > 3 && (
                  <Link
                    href={`/calendar?view=day&date=${key}`}
                    className="px-1.5 text-[11px] font-medium text-brand-ink hover:underline"
                  >
                    +{events.length - 3} more
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Week ──────────────────────────────────────────────────────────────────────
export function WeekView({
  days, byDay, rels, today,
}: {
  days: Ymd[]; byDay: Map<string, Gadaring[]>; rels: RelMap; today: Ymd;
}) {
  return (
    // Scrolls horizontally on small screens; the page itself never scrolls.
    <div className="overflow-x-auto rounded-lg border border-hairline bg-surface">
      <div className="grid min-w-[44rem] grid-cols-7">
        {days.map((day) => {
          const key = ymdKey(day);
          const events = sortByStart(byDay.get(key) ?? []);
          const isToday = sameYmd(day, today);
          return (
            <div key={key} className="min-w-0 border-r border-hairline last:border-r-0">
              <div className={cn("border-b border-hairline px-2 py-2 text-center", isToday && "bg-brand-tint")}>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-faint">{WEEKDAY_LABELS[days.indexOf(day)]}</p>
                <p className={cn("text-sm font-semibold", isToday ? "text-brand-ink" : "text-ink")}>{day.d}</p>
              </div>
              <div className="flex min-h-[8rem] flex-col gap-1 p-1.5">
                {events.length === 0
                  ? <span className="px-1 py-2 text-center text-[11px] text-faint">—</span>
                  : events.map((e) => <GadaringChip key={e.id} event={e} rel={relFor(e, rels)} withTime />)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Day ───────────────────────────────────────────────────────────────────────
export function DayView({ day, events, rels }: { day: Ymd; events: Gadaring[]; rels: RelMap }) {
  const sorted = sortByStart(events);
  return (
    <div className="rounded-lg border border-hairline bg-surface">
      <div className="border-b border-hairline px-4 py-3">
        <p className="text-sm font-semibold text-ink">{dayTitle(day)}</p>
      </div>
      {sorted.length === 0 ? (
        <p className="px-4 py-10 text-center text-sm text-muted">No gadarings on this day.</p>
      ) : (
        <ul className="divide-y divide-hairline">
          {sorted.map((e) => {
            const s = REL_STYLE[relFor(e, rels)];
            return (
              <li key={e.id}>
                <Link href={`/events/${e.id}`} className="flex items-center gap-3 px-4 py-3 outline-none transition-colors hover:bg-page/60 focus-visible:bg-page/60">
                  <span className="w-16 shrink-0 text-sm font-medium tabular-nums text-muted">{eventTime(e.startDate)}</span>
                  <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full", s.dot)} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">{e.name}</span>
                    <span className="block truncate text-xs text-muted">{e.venue}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// ── Legend ────────────────────────────────────────────────────────────────────
export function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
      {(Object.keys(REL_STYLE) as Rel[]).map((r) => (
        <span key={r} className="inline-flex items-center gap-1.5">
          <span className={cn("h-2.5 w-2.5 rounded-full", REL_STYLE[r].dot)} aria-hidden />
          {REL_STYLE[r].label}
        </span>
      ))}
    </div>
  );
}
