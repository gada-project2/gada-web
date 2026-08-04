import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { DisputeType } from "@/lib/api/types";
import { FileDisputeForm } from "@/components/app/disputes/FileDisputeForm";

export const metadata: Metadata = { title: "Report an issue" };

type SP = Record<string, string | string[] | undefined>;
const str = (sp: SP, k: string): string | undefined => {
  const v = sp[k];
  return Array.isArray(v) ? v[0] : v;
};
const TYPES: DisputeType[] = ["PURCHASE", "PAYOUT", "VENDOR_BOOTH", "GENERAL"];

export default async function FileDisputePage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const rawType = str(sp, "type");
  const presetType = TYPES.includes(rawType as DisputeType) ? (rawType as DisputeType) : undefined;

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <Link href="/disputes" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40 rounded">
        <ArrowLeft className="h-4 w-4" aria-hidden /> My disputes
      </Link>

      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Report an issue</h1>
        <p className="text-sm text-muted">Tell us what happened and we&apos;ll look into it. You&apos;ll be able to follow the conversation here.</p>
      </header>

      <FileDisputeForm
        presetType={presetType}
        purchaseId={str(sp, "purchaseId")}
        eventPayoutId={str(sp, "eventPayoutId")}
        vendorBoothId={str(sp, "vendorBoothId")}
        eventId={str(sp, "eventId")}
        anchorLabel={str(sp, "anchorLabel")}
      />
    </div>
  );
}
