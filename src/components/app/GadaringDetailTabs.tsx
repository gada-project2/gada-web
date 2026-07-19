"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { Info, Ticket as TicketIcon, HeartHandshake, MapPin, Users, Calendar, Shirt, ScrollText, MessageSquare, Star } from "lucide-react";
import type { Gadaring, TicketTier, VolunteerRole, PingPoint, Assignee, VolunteerApplicationStatus, GadaringReviewsPage } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { EmptyState } from "@/components/ui/EmptyState";
import { VolunteerApply } from "@/components/app/VolunteerApply";
import { MapViewDynamic } from "@/components/app/MapView.dynamic";
import { ReviewsPanel } from "@/components/app/ReviewsPanel";
import { ChatThread } from "@/components/chat/ChatThread";
import { buyFreeTicket, buyPaidTicket } from "@/lib/tickets/actions";
import { loadGadaringChat, sendGadaringMessageAction, createGadaringPollAction } from "@/lib/chat/actions";
import { useUser } from "@/app/(app)/user-context";
import { cn, formatNaira } from "@/lib/utils";

type TabKey = "overview" | "tickets" | "volunteers" | "map" | "reviews" | "attendees" | "chat";

export function GadaringDetailTabs({
  gadaring, tickets, roles, pingPoints, assignees, myVolunteerStatus,
  reviews, canReview, alreadyReviewed, isConvener, myPurchaseStatus,
}: {
  gadaring: Gadaring; tickets: TicketTier[]; roles: VolunteerRole[]; pingPoints: PingPoint[]; assignees: Assignee[];
  myVolunteerStatus?: VolunteerApplicationStatus | null;
  reviews: GadaringReviewsPage; canReview: boolean; alreadyReviewed: boolean; isConvener: boolean;
  myPurchaseStatus?: string | null;
}) {
  const [tab, setTab] = useState<TabKey>("overview");
  const avgRating = reviews.summary.avgOverall;
  const tabs: { key: TabKey; label: string; icon: typeof Info; badge?: string }[] = [
    { key: "overview", label: "Overview", icon: Info },
    { key: "tickets", label: "Tickets", icon: TicketIcon },
    { key: "volunteers", label: "Volunteers", icon: HeartHandshake },
    { key: "map", label: "Map", icon: MapPin },
    { key: "reviews", label: "Reviews", icon: Star, badge: reviews.summary.total > 0 && avgRating != null ? avgRating.toFixed(1) : undefined },
    { key: "attendees", label: "Attendees", icon: Users },
    { key: "chat", label: "Chat", icon: MessageSquare },
  ];

  return (
    <div className="space-y-5">
      <div className="flex gap-1 overflow-x-auto border-b border-hairline" role="tablist">
        {tabs.map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.key)}
              className={cn(
                "flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand/40",
                active ? "border-brand text-ink" : "border-transparent text-muted hover:text-ink",
              )}
            >
              <t.icon className="h-4 w-4" aria-hidden /> {t.label}
              {t.badge && (
                <span className="ml-0.5 inline-flex items-center gap-0.5 rounded-full bg-invited-tint px-1.5 py-0.5 text-[11px] font-semibold text-invited-ink">
                  <Star className="h-2.5 w-2.5 fill-invited text-invited" aria-hidden />{t.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div role="tabpanel">
        {tab === "overview" && <Overview gadaring={gadaring} />}
        {tab === "tickets" && <Tickets gadaring={gadaring} tickets={tickets} />}
        {tab === "volunteers" && <Volunteers gadaring={gadaring} roles={roles} myVolunteerStatus={myVolunteerStatus} />}
        {tab === "map" && <MapPanel gadaring={gadaring} pingPoints={pingPoints} />}
        {tab === "reviews" && (
          <ReviewsPanel
            gadaringId={gadaring.id}
            initial={reviews}
            canReview={canReview}
            alreadyReviewed={alreadyReviewed}
            isConvener={isConvener}
            myPurchaseStatus={myPurchaseStatus}
          />
        )}
        {tab === "attendees" && <Attendees assignees={assignees} />}
        {tab === "chat" && (
          <ChatThread
            title="Gadaring chat"
            queryKey={["gadaring-chat", gadaring.id]}
            loadMessages={() => loadGadaringChat(gadaring.id)}
            onSend={sendGadaringMessageAction.bind(null, gadaring.id)}
            onCreatePoll={createGadaringPollAction.bind(null, gadaring.id)}
          />
        )}
      </div>
    </div>
  );
}

function Row({ icon: Icon, label, value }: { icon: typeof Info; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-faint" aria-hidden />
      <div>
        <p className="text-xs uppercase tracking-wide text-faint">{label}</p>
        <p className="text-sm text-ink">{value}</p>
      </div>
    </div>
  );
}

function Overview({ gadaring }: { gadaring: Gadaring }) {
  const me = useUser();
  const convener = gadaring.convener;
  const canMessageConvener = convener?.id && convener.id !== me.id;
  return (
    <div className="space-y-5">
      {gadaring.description && <p className="text-sm leading-relaxed text-muted">{gadaring.description}</p>}
      <Card className="grid gap-4 p-5 sm:grid-cols-2">
        <Row icon={Calendar} label="Capacity" value={gadaring.maxAttendees ? `${gadaring.maxAttendees.toLocaleString()} max` : "Not specified"} />
        {gadaring.dressCode && <Row icon={Shirt} label="Dress code" value={gadaring.dressCode} />}
        {gadaring.additionalInfo && <Row icon={ScrollText} label="Good to know" value={gadaring.additionalInfo} />}
      </Card>
      {convener && (
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-tint text-sm font-semibold text-brand-ink">
            {(convener.displayName || "?").charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-faint">Hosted by</p>
            <p className="text-sm font-medium text-ink">{convener.displayName ?? "Convener"}</p>
          </div>
          {canMessageConvener && (
            <Link
              href={`/messages/${convener.id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-hairline-strong px-3 py-1.5 text-sm font-medium text-brand-ink outline-none transition-colors hover:bg-brand-tint focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              <MessageSquare className="h-4 w-4" aria-hidden /> Message
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

function Tickets({ gadaring, tickets }: { gadaring: Gadaring; tickets: TicketTier[] }) {
  const cancelled = gadaring.status === "CANCELLED";

  if (tickets.length === 0) {
    return <EmptyState icon={TicketIcon} title="No tickets yet" description="This gadaring hasn't published any ticket tiers." />;
  }

  return (
    <div className="space-y-3">
      {cancelled && (
        <p className="rounded-[12px] bg-coral-tint px-3.5 py-2.5 text-sm text-coral-ink" role="status">
          This gadaring has been cancelled — tickets aren&apos;t available.
        </p>
      )}
      {tickets.map((t) => {
        const free = gadaring.isFree || t.priceKobo === 0;
        return (
          <Card key={t.id} className="flex items-center justify-between gap-4 p-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-ink">{t.name}</h3>
                <Pill tone="neutral">{t.type}</Pill>
              </div>
              {t.description && <p className="mt-0.5 line-clamp-2 text-sm text-muted">{t.description}</p>}
              {t.perks && t.perks.length > 0 && <p className="mt-1 text-xs text-faint">{t.perks.join(" · ")}</p>}
            </div>
            <div className="flex shrink-0 flex-col items-end gap-2">
              <Pill tone="brand">{free ? "Free" : formatNaira(t.priceKobo)}</Pill>
              <BuyButton gadaringId={gadaring.id} ticketId={t.id} free={free} disabled={cancelled} />
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function BuyButton({ gadaringId, ticketId, free, disabled }: { gadaringId: string; ticketId: string; free: boolean; disabled?: boolean }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function go() {
    setError(null);
    startTransition(async () => {
      try {
        // On success these redirect (to the ticket, or to the payment gateway).
        if (free) await buyFreeTicket(gadaringId, ticketId, 1);
        else await buyPaidTicket(gadaringId, ticketId, 1);
      } catch {
        setError("Couldn't start checkout. Please try again.");
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button size="sm" onClick={go} disabled={pending || disabled}>
        {pending ? "Working…" : free ? "Get ticket" : "Buy"}
      </Button>
      {error && <span className="text-xs text-coral-ink" role="alert">{error}</span>}
    </div>
  );
}

function volunteerStatusPill(status: VolunteerApplicationStatus) {
  if (status === "APPROVED") return <Pill tone="brand">Approved</Pill>;
  if (status === "REJECTED") return <Pill tone="coral">Not selected</Pill>;
  if (status === "SUSPENDED") return <Pill tone="coral">Suspended</Pill>;
  return <Pill tone="invited">Pending review</Pill>;
}

function Volunteers({ gadaring, roles, myVolunteerStatus }: { gadaring: Gadaring; roles: VolunteerRole[]; myVolunteerStatus?: VolunteerApplicationStatus | null }) {
  if (roles.length === 0) {
    return <EmptyState icon={HeartHandshake} title="No volunteer roles" description="This gadaring isn't recruiting volunteers right now." />;
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {roles.map((r) => (
          <Card key={r.id} className="p-4">
            <h3 className="font-semibold text-ink">{r.roleName}</h3>
            <p className="mt-0.5 text-sm text-muted">{r.numberNeeded} needed</p>
            {r.skillsRequired && r.skillsRequired.length > 0 && (
              <p className="mt-1 text-xs text-faint">Skills: {r.skillsRequired.join(", ")}</p>
            )}
            {r.benefits && <p className="mt-1 text-xs text-faint">Perks: {r.benefits}</p>}
          </Card>
        ))}
      </div>

      {myVolunteerStatus ? (
        <Card className="flex items-center justify-between gap-3 p-4">
          <div>
            <p className="font-medium text-ink">Your application</p>
            <p className="text-sm text-muted">You&apos;ve already applied to volunteer for this gadaring.</p>
          </div>
          {volunteerStatusPill(myVolunteerStatus)}
        </Card>
      ) : (
        <VolunteerApply gadaringId={gadaring.id} roles={roles} />
      )}
    </div>
  );
}

function MapPanel({ gadaring, pingPoints }: { gadaring: Gadaring; pingPoints: PingPoint[] }) {
  if (pingPoints.length === 0) {
    return <EmptyState icon={MapPin} title="No location markers" description="This gadaring hasn't added any ping points yet." />;
  }
  return (
    <div className="space-y-3">
      <MapViewDynamic
        markers={pingPoints.map((p) => ({
          id: p.id,
          latitude: p.latitude,
          longitude: p.longitude,
          label: p.label || p.type || "Marker",
          type: typeof p.type === "string" ? p.type : undefined,
        }))}
        center={
          gadaring.latitude != null && gadaring.longitude != null
            ? { lat: gadaring.latitude, lng: gadaring.longitude }
            : undefined
        }
      />
      {/* Supplementary text list — keeps marker data available without the map. */}
      {pingPoints.map((p) => (
        <Card key={p.id} className="flex items-center gap-3 p-4">
          <MapPin className="h-5 w-5 shrink-0 text-brand-ink" aria-hidden />
          <div className="min-w-0">
            <p className="font-medium text-ink">{p.label || p.type || "Marker"}</p>
            <p className="text-xs text-muted">{p.latitude.toFixed(5)}, {p.longitude.toFixed(5)}</p>
          </div>
          {p.type && <Pill tone="neutral" className="ml-auto">{p.type}</Pill>}
        </Card>
      ))}
    </div>
  );
}

function Attendees({ assignees }: { assignees: Assignee[] }) {
  if (assignees.length === 0) {
    return <EmptyState icon={Users} title="No attendees to show" description="The attendee list isn't public for this gadaring." />;
  }
  return (
    <div className="space-y-2">
      {assignees.map((a) => (
        <Card key={a.id} className="flex items-center gap-3 p-3">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-hairline text-sm font-semibold text-muted">
            {a.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-medium text-ink">{a.name}</p>
            <p className="text-xs text-faint">{a.role}</p>
          </div>
        </Card>
      ))}
    </div>
  );
}
