import type { Metadata } from "next";
import Link from "next/link";
import { MapPinned } from "lucide-react";
import { listGadarings } from "@/lib/api/gadarings";
import { EmptyState } from "@/components/ui/EmptyState";
import { MapViewDynamic } from "@/components/app/MapView.dynamic";
import { formatEventDate } from "@/lib/utils";
import { Locate } from "./locate";

// Reads searchParams (lat/lng/radius) + the session cookie → dynamic.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Map" };

type SP = Record<string, string | string[] | undefined>;

// Fallback centre when the visitor hasn't been located yet — Abuja.
const ABUJA = { lat: 9.0765, lng: 7.3986 };
const RADIUS_KM = 50;
const PER_PAGE = 100;

function str(sp: SP, key: string): string | undefined {
  const v = sp[key];
  return Array.isArray(v) ? v[0] : v;
}
function num(sp: SP, key: string): number | undefined {
  const v = str(sp, key);
  if (v === undefined) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

export default async function MapPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const lat = num(sp, "lat");
  const lng = num(sp, "lng");
  const radius = num(sp, "radius") ?? RADIUS_KM;

  // Same function discover uses. Passing lat/lng makes each event carry a
  // `distance`; we grab all nearby at once since we're plotting, not paginating.
  const page = await listGadarings({ lat, lng, radius, perPage: PER_PAGE });
  const events = page.items;

  // Only events with real coordinates can be plotted.
  const plottable = events.filter((e) => e.latitude != null && e.longitude != null);
  const missing = events.length - plottable.length;

  const center = lat != null && lng != null ? { lat, lng } : ABUJA;

  const markers = plottable.map((e) => ({
    id: e.id,
    latitude: e.latitude!,
    longitude: e.longitude!,
    label: e.name,
    popup: (
      <div className="space-y-1">
        <strong className="text-ink">{e.name}</strong>
        <div className="text-xs text-muted">{formatEventDate(e.startDate)}</div>
        {e.distance != null && (
          <div className="text-xs text-muted">{e.distance.toFixed(1)} km away</div>
        )}
        <Link href={`/events/${e.id}`} className="inline-block text-xs font-medium text-brand-ink hover:underline">
          View gadaring →
        </Link>
      </div>
    ),
  }));

  return (
    <div className="space-y-5">
      <Locate />
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Map</h1>
        <p className="text-sm text-muted">Gadarings happening near you, plotted on a map.</p>
      </header>

      {events.length === 0 ? (
        <EmptyState
          icon={MapPinned}
          title="No gadarings nearby"
          description="There aren't any gadarings around you right now — check back soon or widen your search from Discover."
        />
      ) : (
        <div className="space-y-2">
          <MapViewDynamic markers={markers} center={center} zoom={12} height="calc(100dvh - 13rem)" />
          {missing > 0 && (
            <p className="text-xs text-faint">
              {missing} {missing === 1 ? "gadaring doesn't" : "gadarings don't"} have a location set and{" "}
              {missing === 1 ? "isn't" : "aren't"} shown on the map.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
