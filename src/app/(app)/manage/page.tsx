import type { Metadata } from "next";
import Link from "next/link";
import { CalendarPlus, ChevronRight } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { canConvene } from "@/lib/auth/capabilities";
import { listMyGadarings } from "@/lib/api/manage";
import type { Gadaring, GadaringStatus } from "@/lib/api/types";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { HostingNotEnabled } from "@/components/app/HostingNotEnabled";
import { formatEventDateShort } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Manage events" };

const GROUPS: { status: GadaringStatus; label: string }[] = [
  { status: "DRAFT", label: "Drafts" },
  { status: "UPCOMING", label: "Upcoming" },
  { status: "ONGOING", label: "Ongoing" },
  { status: "PAST", label: "Past" },
  { status: "CANCELLED", label: "Cancelled" },
];

// Lifecycle status — a draft must never look like a live event.
function statusPill(g: Gadaring) {
  switch (g.status) {
    case "DRAFT": return <Pill tone="neutral">Draft</Pill>;
    case "ONGOING": return <Pill tone="coral">Live</Pill>;
    case "UPCOMING": return <Pill tone="brand">Upcoming</Pill>;
    case "CANCELLED": return <Pill tone="coral">Cancelled</Pill>;
    case "PAST": return <Pill tone="neutral">Past</Pill>;
    default: return <Pill tone="neutral">{g.status}</Pill>;
  }
}

// Moderation status — only meaningful once published.
function adminPill(g: Gadaring) {
  if (g.status === "DRAFT") return null;
  if (g.adminStatus === "APPROVED") return <Pill tone="brand">Approved</Pill>;
  if (g.adminStatus === "DECLINED") return <Pill tone="coral">Declined</Pill>;
  return <Pill tone="invited">Pending review</Pill>;
}

export default async function ManagePage() {
  const user = await requireUser();
  if (!canConvene(user)) return <HostingNotEnabled />;

  const all = await listMyGadarings({ perPage: 100 });

  // TEMPORARY diagnostic — remove once the user confirms /manage shows their events.
  console.warn("[diag] canConvene=", canConvene(user), " role=", user.role, " myGadarings=", all.length);

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Your events</h1>
          <p className="text-sm text-muted">Create, publish and manage your gadarings.</p>
        </div>
        <ButtonLink href="/create" size="sm"><CalendarPlus className="h-4 w-4" /> Create</ButtonLink>
      </header>

      {all.length === 0 ? (
        <EmptyState
          icon={CalendarPlus}
          title="No events yet"
          description="Create your first gadaring — it saves as a draft until you publish."
          action={<ButtonLink href="/create" size="sm">Create event</ButtonLink>}
        />
      ) : (
        GROUPS.map(({ status, label }) => {
          const items = all.filter((g) => g.status === status);
          if (items.length === 0) return null;
          return (
            <section key={status} className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-faint">{label} · {items.length}</h2>
              <div className="space-y-3">
                {items.map((g) => (
                  <Link key={g.id} href={`/manage/${g.id}`} className="block outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded-lg">
                    <Card className="flex items-center gap-3 p-4 transition-colors hover:border-hairline-strong">
                      <div className="min-w-0 flex-1">
                        <h3 className="line-clamp-1 font-semibold text-ink">{g.name}</h3>
                        <p className="text-xs text-muted">{formatEventDateShort(g.startDateTime)}</p>
                        {g.status === "DRAFT" && (
                          <p className="mt-1 text-xs text-invited-ink">Not published yet — submit for review to go live</p>
                        )}
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        {statusPill(g)}
                        {adminPill(g)}
                      </div>
                      <ChevronRight className="h-5 w-5 shrink-0 text-faint" aria-hidden />
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}
