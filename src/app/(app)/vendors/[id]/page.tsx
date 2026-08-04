import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Store, MapPin, Mail, Phone } from "lucide-react";
import { getVendor } from "@/lib/api/vendors";
import { resolveMediaUrl } from "@/lib/api/storage";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ReportIssueLink } from "@/components/app/disputes/ReportIssueLink";
import { formatNaira } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const vendor = await getVendor(id);
  return { title: vendor ? vendor.storeName : "Vendor" };
}

export default async function VendorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const vendor = await getVendor(id);
  if (!vendor) notFound();

  const [galleryUrls, productThumbs] = await Promise.all([
    Promise.all((vendor.gallery ?? []).map((g) => resolveMediaUrl(g.imageKey))),
    Promise.all((vendor.products ?? []).map((p) => resolveMediaUrl(p.thumbnailKey))),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/vendors" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> All vendors
      </Link>

      <header className="flex items-start gap-4">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[12px] bg-brand-tint text-brand-ink">
          <Store className="h-6 w-6" aria-hidden />
        </span>
        <div className="min-w-0 space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{vendor.storeName}</h1>
          <p className="text-sm text-muted">{vendor.ownerName}</p>
          {vendor.boothAddress && (
            <p className="flex items-center gap-1.5 text-sm text-muted">
              <MapPin className="h-4 w-4 shrink-0 text-faint" aria-hidden /> {vendor.boothAddress}
            </p>
          )}
        </div>
      </header>

      {/* Contact */}
      <Card className="flex flex-wrap gap-x-6 gap-y-2 p-4 text-sm">
        <a href={`mailto:${vendor.email}`} className="inline-flex items-center gap-2 text-ink hover:text-brand-ink">
          <Mail className="h-4 w-4 text-faint" aria-hidden /> {vendor.email}
        </a>
        {vendor.phoneNumber && (
          <a href={`tel:${vendor.phoneNumber}`} className="inline-flex items-center gap-2 text-ink hover:text-brand-ink">
            <Phone className="h-4 w-4 text-faint" aria-hidden /> {vendor.phoneNumber}
          </a>
        )}
      </Card>

      {/* Gallery */}
      {galleryUrls.some(Boolean) && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-ink">Gallery</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {vendor.gallery.map((g, i) =>
              galleryUrls[i] ? (
                /* eslint-disable-next-line @next/next/no-img-element -- signed/CDN URL, not an optimisable asset */
                <img key={g.id} src={galleryUrls[i]!} alt="" className="aspect-square w-full rounded-lg object-cover" />
              ) : null,
            )}
          </div>
        </section>
      )}

      {/* Products / price list */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-ink">Price list</h2>
        {vendor.products.length === 0 ? (
          <EmptyState title="No items listed yet" description="This vendor hasn't added any products." />
        ) : (
          <Card className="divide-y divide-hairline">
            {vendor.products.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3 p-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-[10px] bg-hairline text-faint">
                  {productThumbs[i] ? (
                    /* eslint-disable-next-line @next/next/no-img-element -- signed/CDN URL, not an optimisable asset */
                    <img src={productThumbs[i]!} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <Store className="h-4 w-4" aria-hidden />
                  )}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{p.productName}</span>
                <span className="text-sm font-semibold text-brand-ink">
                  {p.priceKobo === 0 ? "Free" : formatNaira(p.priceKobo)}
                </span>
              </div>
            ))}
          </Card>
        )}
      </section>

      <div className="border-t border-hairline pt-4">
        {/* GENERAL, no booth anchor — a booth can be disputed by more than one
            party, so we don't presume one here (mirrors mobile's decision). */}
        <ReportIssueLink type="GENERAL" anchorLabel={vendor.storeName}>
          Report an issue with this vendor
        </ReportIssueLink>
      </div>
    </div>
  );
}
