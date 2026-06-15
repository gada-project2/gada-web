import type { Metadata } from "next";
import Link from "next/link";
import { ShieldPlus, ChevronRight } from "lucide-react";
import { getIncomingFindMe } from "@/lib/api/map";
import { listIceContacts } from "@/lib/api/account";
import { Card } from "@/components/ui/Card";
import { LiveLocationShare } from "@/components/app/safety/LiveLocationShare";
import { FindMeInbox } from "@/components/app/safety/FindMeInbox";
import { SendFindMe } from "@/components/app/safety/SendFindMe";
import type { FindMeRequest, IceContact } from "@/lib/api/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Safety" };

export default async function SafetyPage() {
  // Degrade gracefully if either read fails — the page is still useful.
  const [incoming, iceContacts] = await Promise.all([
    getIncomingFindMe().catch((): FindMeRequest[] => []),
    listIceContacts().catch((): IceContact[] => []),
  ]);

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Safety</h1>
        <p className="text-sm text-muted">Share your location with emergency contacts and respond to Find Me requests.</p>
      </header>

      <LiveLocationShare />

      <FindMeInbox initial={incoming} />

      <SendFindMe />

      {/* Reuse the ICE contacts built in Settings — context + a jump-off point. */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-ink">Emergency contacts</h2>
          <Link href="/settings" className="text-sm font-medium text-brand-ink hover:underline">Manage</Link>
        </div>
        <Link href="/settings" className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-brand/40">
          <Card className="flex items-center gap-3 p-4 transition-colors hover:border-hairline-strong">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-hairline text-muted">
              <ShieldPlus className="h-5 w-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium text-ink">
                {iceContacts.length > 0 ? `${iceContacts.length} contact${iceContacts.length === 1 ? "" : "s"} added` : "No contacts yet"}
              </span>
              <span className="block text-sm text-muted">Up to 3 people who can see your location and find you.</span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-faint" aria-hidden />
          </Card>
        </Link>
      </section>

      {/* SOS / panic and arrival/departure alerts have NO backend endpoints in this
          group yet, so they are deliberately not built. TODO(safety-sos),
          TODO(safety-arrival) — add when the API exposes them. */}
    </div>
  );
}
