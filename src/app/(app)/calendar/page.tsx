import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { listGadarings } from "@/lib/api/gadarings";
import { getMyTickets } from "@/lib/api/tickets";
import { myApplications } from "@/lib/api/volunteers";
import type { Gadaring } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import {
  type Ymd, parseYmd, todayYmd, ymdKey, addDays, addMonths, monthGrid, weekDays,
  dayStartUtc, dayEndUtc, keyOf, monthTitle, dayTitle, rangeTitle,
} from "@/lib/calendar/date";
import { MonthView, WeekView, DayView, Legend } from "@/components/app/calendar/CalendarViews";
import { type Rel, relOf, idsFromGadaringRefs } from "@/components/app/calendar/relationship";

// Reads searchParams + the session cookie → dynamic.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Calendar" };

type SP = Record<string, string | string[] | undefined>;
type View = "month" | "week" | "day";

function str(sp: SP, key: string): string | undefined {
  const v = sp[key];
  return Array.isArray(v) ? v[0] : v;
}

export default async function CalendarPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const view: View = ((v) => (v === "week" || v === "day" ? v : "month"))(str(sp, "view"));
  const anchor: Ymd = parseYmd(str(sp, "date")) ?? todayYmd();
  const today = todayYmd();

  // Visible range drives the fetch — only the days in view are requested.
  const grid = monthGrid(anchor);
  const week = weekDays(anchor);
  const rangeStart = view === "month" ? grid[0] : view === "week" ? week[0] : anchor;
  const rangeEnd = view === "month" ? grid[grid.length - 1] : view === "week" ? week[6] : anchor;

  const [page, ticketSet, volunteerSet] = await Promise.all([
    listGadarings({
      dateFrom: dayStartUtc(rangeStart).toISOString(),
      dateTo: dayEndUtc(rangeEnd).toISOString(),
      perPage: 100,
    }),
    // Both tabs so colour-coding works for past and future ranges alike.
    Promise.all([getMyTickets("upcoming"), getMyTickets("past")])
      .then(([a, b]) => idsFromGadaringRefs([...a, ...b]))
      .catch(() => new Set<string>()),
    myApplications().then(idsFromGadaringRefs).catch(() => new Set<string>()),
  ]);

  const events = page.items;
  const truncated = page.total > events.length;

  // Bucket events by Lagos day + precompute each event's relationship.
  const byDay = new Map<string, Gadaring[]>();
  const rels = new Map<string, Rel>();
  for (const g of events) {
    const k = keyOf(new Date(g.startDate));
    (byDay.get(k) ?? byDay.set(k, []).get(k)!).push(g);
    rels.set(g.id, relOf(g.id, ticketSet, volunteerSet));
  }

  // Navigation hrefs.
  const mk = (v: View, d: Ymd) => `/calendar?view=${v}&date=${ymdKey(d)}`;
  const step = (n: 1 | -1): Ymd =>
    view === "month" ? addMonths(anchor, n) : view === "week" ? addDays(anchor, 7 * n) : addDays(anchor, n);
  const title = view === "month" ? monthTitle(anchor) : view === "week" ? rangeTitle(week[0], week[6]) : dayTitle(anchor);

  const tabs: { key: View; label: string }[] = [
    { key: "month", label: "Month" },
    { key: "week", label: "Week" },
    { key: "day", label: "Day" },
  ];

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Calendar</h1>
        <p className="text-sm text-muted">Gadarings across the dates you&apos;re viewing, colour-coded to you.</p>
      </header>

      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-[10px] border border-hairline-strong bg-surface">
            <Link href={mk(view, step(-1))} aria-label="Previous" className="grid h-9 w-9 place-items-center rounded-l-[10px] text-muted outline-none hover:bg-hairline/60 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40">
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <Link href={mk(view, step(1))} aria-label="Next" className="grid h-9 w-9 place-items-center rounded-r-[10px] border-l border-hairline text-muted outline-none hover:bg-hairline/60 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40">
              <ChevronRight className="h-5 w-5" />
            </Link>
          </div>
          <Link href={mk(view, today)} className="inline-flex h-9 items-center rounded-[10px] border border-hairline-strong bg-surface px-3 text-sm font-medium text-ink outline-none hover:bg-hairline/60 focus-visible:ring-2 focus-visible:ring-brand/40">
            Today
          </Link>
          <h2 className="ml-1 min-w-0 truncate text-base font-semibold text-ink">{title}</h2>
        </div>

        {/* View switcher */}
        <div className="inline-flex rounded-[10px] border border-hairline-strong bg-surface p-0.5">
          {tabs.map((t) => (
            <Link
              key={t.key}
              href={mk(t.key, anchor)}
              aria-current={view === t.key ? "page" : undefined}
              className={cn(
                "rounded-[8px] px-3 py-1.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand/40",
                view === t.key ? "bg-brand-tint text-brand-ink" : "text-muted hover:text-ink",
              )}
            >
              {t.label}
            </Link>
          ))}
        </div>
      </div>

      <Legend />

      {view === "month" && <MonthView grid={grid} month={anchor.m} byDay={byDay} rels={rels} today={today} />}
      {view === "week" && <WeekView days={week} byDay={byDay} rels={rels} today={today} />}
      {view === "day" && <DayView day={anchor} events={byDay.get(ymdKey(anchor)) ?? []} rels={rels} />}

      {truncated && (
        <p className="text-xs text-faint">
          Showing the first {events.length} of {page.total} gadarings in this range — narrow the range to see the rest.
        </p>
      )}

      {/* TODO(reminders/birthdays): the product docs mention personal reminders and
          contact birthdays, but no API endpoints exist for them yet — events only. */}
    </div>
  );
}
