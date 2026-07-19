import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin, Ticket, Users, HeartHandshake, ScanLine, UserCheck, Star } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { canConvene } from "@/lib/auth/capabilities";
import { getMyGadaring, getMyTickets, getMyPingPoints, getMyVolunteerConfig, listAssignees } from "@/lib/api/manage";
import { getInterestStatus } from "@/lib/api/interest";
import { resolveMediaUrl } from "@/lib/api/storage";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { HostingNotEnabled } from "@/components/app/HostingNotEnabled";
import { ManageActions } from "@/components/app/manage/ManageActions";
import { BannerManager } from "@/components/app/manage/BannerManager";
import { TierManager } from "@/components/app/manage/TierManager";
import { PingPointManager } from "@/components/app/manage/PingPointManager";
import { AssigneeManager } from "@/components/app/manage/AssigneeManager";
import { formatEventDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Manage gadaring" };

function statusPill(status: string) {
  if (status === "ONGOING") return <Pill tone="coral">Live</Pill>;
  if (status === "DRAFT") return <Pill tone="neutral">Draft</Pill>;
  if (status === "CANCELLED") return <Pill tone="coral">Cancelled</Pill>;
  if (status === "COMPLETED") return <Pill tone="neutral">Completed</Pill>;
  return <Pill tone="brand">Published</Pill>;
}

function adminPill(adminStatus: string) {
  if (adminStatus === "APPROVED") return <Pill tone="brand">Approved</Pill>;
  if (adminStatus === "DECLINED") return <Pill tone="coral">Declined</Pill>;
  return <Pill tone="invited">Pending review</Pill>;
}

export default async function ManageDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!canConvene(user)) return <HostingNotEnabled />;

  const { id } = await params;
  const gadaring = await getMyGadaring(id);
  if (!gadaring) notFound();

  const [tickets, pingPoints, roles, assignees, interest, bannerUrl] = await Promise.all([
    getMyTickets(id),
    getMyPingPoints(id),
    getMyVolunteerConfig(id),
    listAssignees(id),
    getInterestStatus(id),
    resolveMediaUrl(gadaring.bannerKey),
  ]);

  const capacity = tickets.reduce((sum, t) => sum + (t.quantity ?? 0), 0);

  const metrics = [
    { icon: Ticket, label: "Ticket tiers", value: String(tickets.length) },
    { icon: Users, label: "Capacity", value: capacity > 0 ? capacity.toLocaleString() : (gadaring.maxAttendees?.toLocaleString() ?? "—") },
    { icon: HeartHandshake, label: "Volunteer roles", value: String(roles.length) },
    { icon: MapPin, label: "Ping points", value: String(pingPoints.length) },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Link href="/manage" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40 rounded">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Your gadarings
      </Link>

      {/* Header */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {statusPill(gadaring.status)}
          {gadaring.status !== "DRAFT" && adminPill(gadaring.adminStatus)}
          <Pill tone="neutral">{gadaring.visibility === "PRIVATE" ? "Private" : "Public"}</Pill>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">{gadaring.name}</h1>
        <p className="flex items-center gap-2 text-sm text-muted"><CalendarDays className="h-4 w-4 shrink-0" aria-hidden /> {formatEventDate(gadaring.startDate)}</p>
        <p className="flex items-center gap-2 text-sm text-muted"><MapPin className="h-4 w-4 shrink-0" aria-hidden /> {gadaring.venue}</p>
        <div className="flex items-center gap-3 pt-1">
          <ManageActions id={gadaring.id} status={gadaring.status} />
          <Link href={`/events/${gadaring.id}`} className="text-sm font-medium text-brand-ink hover:underline">View public page →</Link>
        </div>
        {gadaring.status === "DRAFT" && (
          <p className="rounded-[12px] bg-invited-tint px-3.5 py-2.5 text-sm text-invited-ink">
            Publishing submits this gadaring for admin review (adminStatus becomes <strong>Pending</strong>). It appears in Discover once approved.
          </p>
        )}
      </header>

      <BannerManager gadaringId={gadaring.id} initialKey={gadaring.bannerKey} initialUrl={bannerUrl} />

      {/* Check-in entry — prominent for live/upcoming events */}
      <Link
        href={`/manage/${gadaring.id}/checkin`}
        className="flex items-center justify-between gap-3 rounded-lg bg-brand px-5 py-4 text-white outline-none transition-colors hover:bg-brand-ink focus-visible:ring-2 focus-visible:ring-brand/50"
      >
        <span className="flex items-center gap-3">
          <ScanLine className="h-5 w-5" aria-hidden />
          <span>
            <span className="block font-semibold">Open check-in scanner</span>
            <span className="block text-sm text-white/85">Scan ticket QR codes at the gate</span>
          </span>
        </span>
        <span aria-hidden>→</span>
      </Link>

      {/* Live attendance — ticketsSold / checkedInCount come straight off the
          event response; interestedCount comes from the interest endpoint. */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Card className="space-y-1 p-4">
          <Ticket className="h-5 w-5 text-muted" aria-hidden />
          <p className="text-xl font-semibold text-ink">{gadaring.ticketsSold.toLocaleString()}</p>
          <p className="text-xs text-faint">Tickets sold</p>
        </Card>
        <Card className="space-y-1 p-4">
          <UserCheck className="h-5 w-5 text-muted" aria-hidden />
          <p className="text-xl font-semibold text-ink">{gadaring.checkedInCount.toLocaleString()}</p>
          <p className="text-xs text-faint">
            {gadaring.ticketsSold > 0 ? `of ${gadaring.ticketsSold.toLocaleString()} checked in` : "Checked in"}
          </p>
        </Card>
        <Card className="space-y-1 p-4">
          <Star className="h-5 w-5 text-muted" aria-hidden />
          <p className="text-xl font-semibold text-ink">{interest.interestedCount.toLocaleString()}</p>
          <p className="text-xs text-faint">Interested</p>
        </Card>
      </section>

      <Link href={`/manage/${gadaring.id}/volunteers`} className="flex items-center justify-between gap-3 rounded-lg border border-hairline bg-surface px-5 py-4 outline-none transition-colors hover:border-hairline-strong focus-visible:ring-2 focus-visible:ring-brand/40">
        <span className="flex items-center gap-3">
          <HeartHandshake className="h-5 w-5 text-volunteering-ink" aria-hidden />
          <span>
            <span className="block font-semibold text-ink">Manage volunteers</span>
            <span className="block text-sm text-muted">Configure roles and review applications</span>
          </span>
        </span>
        <span aria-hidden className="text-faint">→</span>
      </Link>

      {/* Metrics */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {metrics.map((m) => (
          <Card key={m.label} className="space-y-1 p-4">
            <m.icon className="h-5 w-5 text-muted" aria-hidden />
            <p className="text-xl font-semibold text-ink">{m.value}</p>
            <p className="text-xs text-faint">{m.label}</p>
          </Card>
        ))}
      </section>

      <TierManager gadaringId={gadaring.id} tiers={tickets} />
      <PingPointManager
        gadaringId={gadaring.id}
        pingPoints={pingPoints}
        eventCenter={
          gadaring.latitude != null && gadaring.longitude != null
            ? { lat: gadaring.latitude, lng: gadaring.longitude }
            : null
        }
      />
      <AssigneeManager gadaringId={gadaring.id} assignees={assignees} />
    </div>
  );
}
