import Link from "next/link";
import { CalendarDays, QrCode } from "lucide-react";
import type { Purchase } from "@/lib/api/types";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { categoryStyle } from "./category";
import { cn, formatEventDateShort } from "@/lib/utils";

export function statusPill(p: Purchase) {
  if (p.checkedInAt !== null) return <Pill tone="brand">Checked in</Pill>;
  switch (p.status) {
    case "CANCELLED": return <Pill tone="coral">Cancelled</Pill>;
    case "USED": return <Pill tone="neutral">Used</Pill>;
    case "PAST": return <Pill tone="neutral">Past</Pill>;
    default: return <Pill tone="brand">Valid</Pill>;
  }
}

export function TicketCard({ purchase }: { purchase: Purchase }) {
  const g = purchase.event;
  const style = g ? categoryStyle(g.category) : null;
  const Icon = style?.icon ?? QrCode;

  return (
    <Link
      href={`/tickets/${purchase.id}`}
      className="block outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded-lg"
    >
      <Card className="flex items-center gap-4 p-4 transition-colors hover:border-hairline-strong">
        <div className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-[12px]", style?.bg ?? "bg-hairline")}>
          <Icon className={cn("h-6 w-6", style?.fg ?? "text-muted")} aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-1 font-semibold text-ink">{g?.name ?? "Gadaring"}</h3>
          <p className="text-sm text-muted">
            {purchase.ticketTier?.name ?? "Ticket"}
            {purchase.quantity > 1 ? ` · ×${purchase.quantity}` : ""}
          </p>
          {g?.startDate && (
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-faint">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden /> {formatEventDateShort(g.startDate)}
            </p>
          )}
        </div>
        <div className="shrink-0">{statusPill(purchase)}</div>
      </Card>
    </Link>
  );
}
