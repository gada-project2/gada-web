import Link from "next/link";
import { MapPin, CalendarDays, Users } from "lucide-react";
import type { Gadaring } from "@/lib/api/types";
import { Pill } from "@/components/ui/Pill";
import { categoryStyle } from "./category";
import { cn, formatNaira, formatEventDateShort } from "@/lib/utils";

// Lowest tier price across a gadaring's tiers, or null when unknown.
function minPriceKobo(g: Gadaring): number | null {
  if (!g.tickets || g.tickets.length === 0) return null;
  return g.tickets.reduce((min, t) => (t.priceKobo < min ? t.priceKobo : min), g.tickets[0].priceKobo);
}

function priceLabel(g: Gadaring): string {
  if (g.isFree) return "Free";
  const min = minPriceKobo(g);
  if (min === null) return "Paid";
  if (min === 0) return "Free";
  return `From ${formatNaira(min)}`;
}

// Distance from the requester (km), present only when /events was queried with
// lat/lng. Rendered next to the venue.
function distanceLabel(g: Gadaring): string | null {
  if (typeof g.distance !== "number") return null;
  return g.distance < 1 ? "<1 km away" : `${Math.round(g.distance)} km away`;
}

export function GadaringCard({ gadaring, bannerUrl }: { gadaring: Gadaring; bannerUrl?: string | null }) {
  const style = categoryStyle(gadaring.category);
  const Icon = style.icon;
  const isLive = gadaring.status === "ONGOING";
  const going = gadaring.goingCount ?? gadaring.attendeeCount;
  const distance = distanceLabel(gadaring);

  return (
    <Link
      href={`/events/${gadaring.id}`}
      className="group block overflow-hidden rounded-lg border border-hairline bg-surface outline-none transition-colors hover:border-hairline-strong focus-visible:ring-2 focus-visible:ring-brand/40"
    >
      <div className={cn("relative grid h-32 place-items-center overflow-hidden", style.bg)}>
        {bannerUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- matches ImageUpload; signed R2 URLs aren't in next/image remotePatterns
          <img src={bannerUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <Icon className={cn("h-10 w-10", style.fg)} aria-hidden />
        )}
        <span className="absolute left-3 top-3">
          {isLive ? <Pill tone="coral">Live now</Pill> : <Pill tone="neutral">{style.label}</Pill>}
        </span>
        <span className="absolute right-3 top-3">
          <Pill tone="brand">{priceLabel(gadaring)}</Pill>
        </span>
      </div>

      <div className="space-y-2 p-4">
        <h3 className="line-clamp-1 font-semibold text-ink">{gadaring.name}</h3>
        <div className="flex items-center gap-1.5 text-sm text-muted">
          <CalendarDays className="h-4 w-4 shrink-0" aria-hidden />
          <span className="line-clamp-1">{formatEventDateShort(gadaring.startDate)}</span>
        </div>
        <div className="flex items-center gap-1.5 text-sm text-muted">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden />
          <span className="line-clamp-1">{gadaring.venue}{distance ? ` · ${distance}` : ""}</span>
        </div>
        {typeof going === "number" && (
          <div className="flex items-center gap-1.5 text-sm text-muted">
            <Users className="h-4 w-4 shrink-0" aria-hidden />
            <span>{going.toLocaleString()} going</span>
          </div>
        )}
      </div>
    </Link>
  );
}
