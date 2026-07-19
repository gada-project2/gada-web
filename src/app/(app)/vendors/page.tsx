import type { Metadata } from "next";
import Link from "next/link";
import { Search, Store } from "lucide-react";
import { listVendors } from "@/lib/api/vendors";
import { resolveMediaUrl } from "@/lib/api/storage";
import { VendorCard } from "@/components/app/VendorCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";

// Reads search params → dynamic. Public read, runs server-side (no token).
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Vendors" };

type SP = Record<string, string | string[] | undefined>;
const PER_PAGE = 24;

function str(sp: SP, key: string): string | undefined {
  const v = sp[key];
  return Array.isArray(v) ? v[0] : v;
}

export default async function VendorsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const search = str(sp, "search")?.trim() || undefined;
  const gadaringId = str(sp, "gadaringId") || undefined;
  const page = Number(str(sp, "page")) || 1;

  const result = await listVendors({ search, gadaringId, page, perPage: PER_PAGE });

  // Resolve one cover image per vendor (first gallery image), in parallel.
  const covers = await Promise.all(
    result.items.map((v) => resolveMediaUrl(v.gallery?.[0]?.imageKey)),
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Vendors</h1>
          <p className="text-sm text-muted">Discover stalls, services and price lists from gadaring vendors.</p>
        </div>
        <ButtonLink href="/vendors/me" variant="secondary" size="sm">
          <Store className="h-4 w-4" /> Your store
        </ButtonLink>
      </header>

      <form method="GET" className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" aria-hidden />
        <input
          type="search"
          name="search"
          defaultValue={search ?? ""}
          placeholder="Search vendors by name…"
          aria-label="Search vendors"
          className="h-11 w-full rounded-[12px] border border-hairline-strong bg-surface pl-10 pr-3.5 text-sm text-ink placeholder:text-faint outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30"
        />
        {gadaringId && <input type="hidden" name="gadaringId" value={gadaringId} />}
      </form>

      {result.items.length === 0 ? (
        <EmptyState
          icon={Store}
          title={search ? "No vendors match your search" : "No vendors yet"}
          description={search ? "Try a different name." : "Vendors will appear here as they set up their stores."}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {result.items.map((vendor, i) => (
              <VendorCard key={vendor.id} vendor={vendor} coverUrl={covers[i]} />
            ))}
          </div>

          {(result.total > result.perPage) && (
            <nav className="flex items-center justify-center gap-3 pt-2 text-sm" aria-label="Pagination">
              {page > 1 && (
                <Link className="text-brand-ink hover:underline" href={{ query: { ...(search ? { search } : {}), ...(gadaringId ? { gadaringId } : {}), page: page - 1 } }}>
                  ← Previous
                </Link>
              )}
              <span className="text-muted">Page {page}</span>
              {page * result.perPage < result.total && (
                <Link className="text-brand-ink hover:underline" href={{ query: { ...(search ? { search } : {}), ...(gadaringId ? { gadaringId } : {}), page: page + 1 } }}>
                  Next →
                </Link>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
