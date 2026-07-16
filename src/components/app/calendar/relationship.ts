import type { Gadaring } from "@/lib/api/types";

// The user's own relationship to an event, derived from their tickets and
// volunteer applications. Priority: attending > volunteering > discoverable.
//
// TODO(rsvp): "interested" (red) / "invited" (yellow) states have NO backend
// endpoint — the API exposes no RSVP/interest model — so they are intentionally
// omitted rather than invented.
export type Rel = "attending" | "volunteering" | "discoverable";

export function relOf(id: string, ticketIds: Set<string>, volunteerIds: Set<string>): Rel {
  if (ticketIds.has(id)) return "attending";
  if (volunteerIds.has(id)) return "volunteering";
  return "discoverable";
}

// Text is always ink for legibility; the colour signal is the dot + tinted bg.
export const REL_STYLE: Record<Rel, { dot: string; chip: string; label: string }> = {
  attending: { dot: "bg-attending", chip: "bg-attending/15", label: "Attending" },
  volunteering: { dot: "bg-volunteering", chip: "bg-volunteering-tint", label: "Volunteering" },
  discoverable: { dot: "bg-faint", chip: "bg-hairline", label: "Discoverable" },
};

// Collect the gadaring ids the user relates to from embedded `gadaring` refs.
// Accepts either shape: volunteer applications embed the event under `gadaring`,
// ticket purchases embed it under `event`.
export function idsFromGadaringRefs(
  items: { gadaring?: { id?: string } | null; event?: { id?: string } | null }[],
): Set<string> {
  const set = new Set<string>();
  for (const it of items) {
    const id = it.gadaring?.id ?? it.event?.id;
    if (id) set.add(id);
  }
  return set;
}

export function sortByStart(events: Gadaring[]): Gadaring[] {
  return [...events].sort((a, b) => a.startDate.localeCompare(b.startDate));
}
