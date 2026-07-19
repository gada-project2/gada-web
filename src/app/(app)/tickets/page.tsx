import Link from "next/link";
import { Ticket as TicketIcon, Receipt } from "lucide-react";
import { getMyTickets, getPaymentHistory } from "@/lib/api/tickets";
import { TicketCard } from "@/components/app/TicketCard";
import { PaymentRow } from "@/components/app/PaymentRow";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type SP = Record<string, string | string[] | undefined>;
const TABS = [
  { key: "upcoming", label: "Upcoming" },
  { key: "past", label: "Past" },
] as const;

export default async function TicketsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.tab) ? sp.tab[0] : sp.tab;
  const tab: "upcoming" | "past" = raw === "past" ? "past" : "upcoming";

  const [tickets, payments] = await Promise.all([getMyTickets(tab), getPaymentHistory()]);

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">My tickets</h1>
        <p className="text-sm text-muted">Your gadaring tickets and payment history.</p>
      </header>

      <div className="flex gap-1 border-b border-hairline" role="tablist" aria-label="Ticket tabs">
        {TABS.map((t) => {
          const active = tab === t.key;
          return (
            <Link
              key={t.key}
              href={`/tickets?tab=${t.key}`}
              role="tab"
              aria-selected={active}
              className={cn(
                "border-b-2 px-4 py-2.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand/40",
                active ? "border-brand text-ink" : "border-transparent text-muted hover:text-ink",
              )}
            >
              {t.label}
            </Link>
          );
        })}
      </div>

      {tickets.length === 0 ? (
        <EmptyState
          icon={TicketIcon}
          title={tab === "upcoming" ? "No upcoming tickets" : "No past tickets"}
          description={tab === "upcoming" ? "When you get a ticket, it'll show up here." : "Tickets from gadarings that have ended will appear here."}
          action={tab === "upcoming" ? <ButtonLink href="/discover" size="sm">Browse gadarings</ButtonLink> : undefined}
        />
      ) : (
        <div className="space-y-3">
          {tickets.map((p) => <TicketCard key={p.id} purchase={p} />)}
        </div>
      )}

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
          <Receipt className="h-5 w-5 text-muted" aria-hidden /> Payment history
        </h2>
        {payments.length === 0 ? (
          <EmptyState icon={Receipt} title="No payments yet" description="Your paid ticket transactions will appear here." />
        ) : (
          <div className="space-y-3">
            {payments.map((p) => <PaymentRow key={p.id} payment={p} />)}
          </div>
        )}
      </section>
    </div>
  );
}
