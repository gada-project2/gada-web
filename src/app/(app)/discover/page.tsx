import Link from "next/link";
import { CalendarX, Flame } from "lucide-react";
import { listGadarings, getTrending } from "@/lib/api/gadarings";
import { resolveMediaUrl } from "@/lib/api/storage";
import type { Gadaring, GadaringFilters, GadaringCategory, TicketKind } from "@/lib/api/types";
import { GADARING_CATEGORIES } from "@/lib/api/types";
import { GadaringCard } from "@/components/app/GadaringCard";
import { DiscoverFilters } from "@/components/app/DiscoverFilters";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { Greeting } from "./greeting";
import { Locate } from "./locate";

// Reads search params → dynamic. Public reads run server-side (no token).
export const dynamic = "force-dynamic";

type SP = Record<string, string | string[] | undefined>;
const PER_PAGE = 12;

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

function buildFilters(sp: SP): GadaringFilters {
  const category = str(sp, "category");
  const ticketKind = str(sp, "ticketKind");
  return {
    category: GADARING_CATEGORIES.includes(category as GadaringCategory) ? (category as GadaringCategory) : undefined,
    ticketKind: ticketKind === "FREE" || ticketKind === "PAID" ? (ticketKind as TicketKind) : undefined,
    volunteerEnabled: str(sp, "volunteerEnabled") === "true" ? true : undefined,
    dateFrom: str(sp, "dateFrom"),
    dateTo: str(sp, "dateTo"),
    lat: num(sp, "lat"),
    lng: num(sp, "lng"),
    radius: num(sp, "radius"),
    page: num(sp, "page") ?? 1,
    perPage: PER_PAGE,
  };
}

// No backend text-search param exists on /gadarings, so `q` filters the current
// page server-side. TODO(phase-later): switch to a real search endpoint.
function applyQuery(items: Gadaring[], q?: string): Gadaring[] {
  if (!q) return items;
  const needle = q.toLowerCase();
  return items.filter((g) => g.name.toLowerCase().includes(needle) || g.venue.toLowerCase().includes(needle));
}

export default async function DiscoverPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = str(sp, "q");
  const filters = buildFilters(sp);

  const [page, trending] = await Promise.all([
    listGadarings(filters),
    getTrending({ category: filters.category }),
  ]);

  const items = applyQuery(page.items, q);
  const totalPages = Math.max(1, Math.ceil(page.total / page.perPage));
  const currentPage = page.page;

  // Resolve banner URLs once, server-side, for every card shown (deduped by id).
  const shown = new Map<string, Gadaring>();
  for (const g of [...trending.slice(0, 6), ...items]) shown.set(g.id, g);
  const bannerUrls = new Map(
    await Promise.all(
      [...shown.values()].map(async (g) => [g.id, await resolveMediaUrl(g.bannerKey)] as const),
    ),
  );

  function pageHref(p: number): string {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) {
      if (typeof v === "string") next.set(k, v);
    }
    next.set("page", String(p));
    return `/discover?${next.toString()}`;
  }

  return (
    <div className="space-y-8">
      <Locate />
      <Greeting />
      <DiscoverFilters />

      {!q && trending.length > 0 && (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
            <Flame className="h-5 w-5 text-coral" aria-hidden /> Trending near you
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {trending.slice(0, 6).map((g) => <GadaringCard key={g.id} gadaring={g} bannerUrl={bannerUrls.get(g.id)} />)}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-ink">{q ? `Results for “${q}”` : filters.lat !== undefined ? "Near you" : "All gadarings"}</h2>

        {items.length === 0 ? (
          <EmptyState
            icon={CalendarX}
            title="No gadarings found"
            description={q ? "Try a different search, or clear your filters." : "Try adjusting your filters or check back soon."}
            action={<ButtonLink href="/discover" variant="secondary" size="sm">Clear filters</ButtonLink>}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((g) => <GadaringCard key={g.id} gadaring={g} bannerUrl={bannerUrls.get(g.id)} />)}
            </div>

            {!q && totalPages > 1 && (
              <nav className="flex items-center justify-between pt-2 text-sm" aria-label="Pagination">
                {currentPage > 1
                  ? <Link href={pageHref(currentPage - 1)} className="font-medium text-brand-ink hover:underline">← Previous</Link>
                  : <span className="text-faint">← Previous</span>}
                <span className="text-muted">Page {currentPage} of {totalPages}</span>
                {currentPage < totalPages
                  ? <Link href={pageHref(currentPage + 1)} className="font-medium text-brand-ink hover:underline">Next →</Link>
                  : <span className="text-faint">Next →</span>}
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  );
}
