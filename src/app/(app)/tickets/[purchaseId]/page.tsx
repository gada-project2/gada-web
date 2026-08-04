import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, MapPin, ArrowLeft } from "lucide-react";
import { getTicket } from "@/lib/api/tickets";
import { resolveMediaUrl } from "@/lib/api/storage";
import { Card } from "@/components/ui/Card";
import { TicketQr } from "@/components/app/TicketQr";
import { statusPill } from "@/components/app/TicketCard";
import { ReportIssueLink } from "@/components/app/disputes/ReportIssueLink";
import { formatEventDate, formatNaira } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Ticket" };

export default async function TicketDetailPage({ params }: { params: Promise<{ purchaseId: string }> }) {
  const { purchaseId } = await params;
  const purchase = await getTicket(purchaseId);
  if (!purchase) notFound();

  const g = purchase.event;
  const tier = purchase.ticketTier;
  const bannerUrl = await resolveMediaUrl(g?.bannerKey);

  return (
    <article className="mx-auto max-w-xl space-y-6">
      <Link href="/tickets" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40 rounded">
        <ArrowLeft className="h-4 w-4" aria-hidden /> My tickets
      </Link>

      <div className="space-y-2">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{g?.name ?? "Your ticket"}</h1>
          {statusPill(purchase)}
        </div>
        {g?.startDate && (
          <p className="flex items-center gap-2 text-sm text-muted"><CalendarDays className="h-4 w-4 shrink-0" aria-hidden /> {formatEventDate(g.startDate)}</p>
        )}
        {g?.venue && (
          <p className="flex items-center gap-2 text-sm text-muted"><MapPin className="h-4 w-4 shrink-0" aria-hidden /> {g.venue}</p>
        )}
      </div>

      {bannerUrl && (
        <div className="relative h-40 overflow-hidden rounded-lg">
          {/* eslint-disable-next-line @next/next/no-img-element -- matches ImageUpload; signed R2 URLs aren't in next/image remotePatterns */}
          <img src={bannerUrl} alt={g?.name ?? "Gadaring banner"} className="absolute inset-0 h-full w-full object-cover" />
        </div>
      )}

      <TicketQr purchase={purchase} />

      <Card className="divide-y divide-hairline p-0">
        <Row label="Ticket" value={tier?.name ?? "—"} />
        <Row label="Quantity" value={String(purchase.quantity)} />
        <Row label="Total" value={formatNaira(purchase.totalKobo)} />
        {purchase.holderName && <Row label="Holder" value={purchase.holderName} />}
      </Card>

      <div className="border-t border-hairline pt-4">
        <ReportIssueLink type="PURCHASE" purchaseId={purchaseId} eventId={g?.id ?? undefined} anchorLabel={g?.name ?? "your ticket"}>
          Report an issue with this purchase
        </ReportIssueLink>
      </div>
    </article>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <span className="text-sm text-muted">{label}</span>
      <span className="text-sm font-medium text-ink">{value}</span>
    </div>
  );
}
