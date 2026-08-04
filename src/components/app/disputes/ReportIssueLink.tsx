import Link from "next/link";
import { Flag } from "lucide-react";
import type { DisputeType } from "@/lib/api/types";

/**
 * A "Report an issue" link that pre-fills the File Dispute page from the current
 * context (an anchored entry point). Purely a Link — safe in Server Components.
 */
export function ReportIssueLink({
  type, purchaseId, eventPayoutId, vendorBoothId, eventId, anchorLabel, className, children,
}: {
  type: DisputeType;
  purchaseId?: string;
  eventPayoutId?: string;
  vendorBoothId?: string;
  eventId?: string;
  anchorLabel?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const params = new URLSearchParams({ type });
  if (purchaseId) params.set("purchaseId", purchaseId);
  if (eventPayoutId) params.set("eventPayoutId", eventPayoutId);
  if (vendorBoothId) params.set("vendorBoothId", vendorBoothId);
  if (eventId) params.set("eventId", eventId);
  if (anchorLabel) params.set("anchorLabel", anchorLabel);

  return (
    <Link
      href={`/disputes/new?${params.toString()}`}
      className={className ?? "inline-flex items-center gap-1.5 text-sm font-medium text-muted outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40 rounded"}
    >
      <Flag className="h-4 w-4" aria-hidden /> {children ?? "Report an issue"}
    </Link>
  );
}
