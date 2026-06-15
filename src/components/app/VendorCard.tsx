import Link from "next/link";
import { Store, MapPin } from "lucide-react";
import type { Vendor } from "@/lib/api/types";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { formatNaira } from "@/lib/utils";

/** A marketplace tile. `coverUrl` is a pre-resolved (signed/public) image URL. */
export function VendorCard({ vendor, coverUrl }: { vendor: Vendor; coverUrl?: string | null }) {
  const products = vendor.products ?? [];
  const from = products.length
    ? Math.min(...products.map((p) => p.priceKobo))
    : null;

  return (
    <Link
      href={`/vendors/${vendor.id}`}
      className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
    >
      <Card className="h-full overflow-hidden transition-colors hover:border-hairline-strong">
        <div className="grid aspect-[16/10] place-items-center bg-hairline text-faint">
          {coverUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element -- signed/CDN URL, not an optimisable asset */
            <img src={coverUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <Store className="h-8 w-8" aria-hidden />
          )}
        </div>
        <div className="space-y-2 p-4">
          <div className="space-y-0.5">
            <h3 className="truncate font-semibold text-ink">{vendor.storeName}</h3>
            <p className="truncate text-sm text-muted">{vendor.ownerName}</p>
          </div>
          {vendor.boothAddress && (
            <p className="flex items-center gap-1 truncate text-xs text-faint">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden /> {vendor.boothAddress}
            </p>
          )}
          <div className="flex items-center gap-2 pt-1">
            <Pill tone="neutral">{products.length} {products.length === 1 ? "item" : "items"}</Pill>
            {from !== null && (
              <span className="text-sm font-medium text-brand-ink">
                {from === 0 ? "Free" : `from ${formatNaira(from)}`}
              </span>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}
