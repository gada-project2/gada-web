import type { DisputeStatus, DisputeType } from "@/lib/api/types";

// Pure helpers — safe to import from both Server and Client Components.

type PillTone = "brand" | "coral" | "neutral" | "invited" | "volunteering";

/** Human label + Pill tone for each dispute status (maps mobile's semantic
 *  colours onto web's token tones: info→volunteering, warning→invited,
 *  success→brand, danger→coral). */
export function statusMeta(status: DisputeStatus): { label: string; tone: PillTone } {
  switch (status) {
    case "OPEN": return { label: "Open", tone: "volunteering" };
    case "UNDER_REVIEW": return { label: "Under review", tone: "invited" };
    case "RESOLVED": return { label: "Resolved", tone: "brand" };
    case "REJECTED": return { label: "Rejected", tone: "coral" };
  }
}

/** A status is terminal (thread read-only) when RESOLVED or REJECTED. */
export function isTerminal(status: DisputeStatus): boolean {
  return status === "RESOLVED" || status === "REJECTED";
}

/** Short label for a dispute type (used in chips + summaries). */
export function typeLabel(type: DisputeType): string {
  switch (type) {
    case "PURCHASE": return "Purchase";
    case "PAYOUT": return "Payout";
    case "VENDOR_BOOTH": return "Vendor";
    case "GENERAL": return "General";
  }
}
