import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarDays, MapPin, CheckCircle2 } from "lucide-react";
import { getGadaring, getTickets, getVolunteerConfig, getPingPoints, getAssignees, getEventReviews } from "@/lib/api/gadarings";
import { getInterestStatus } from "@/lib/api/interest";
import { myApplications } from "@/lib/api/volunteers";
import { resolveMediaUrl } from "@/lib/api/storage";
import { requireUser } from "@/lib/auth/session";
import { Pill } from "@/components/ui/Pill";
import { categoryStyle } from "@/components/app/category";
import { GadaringDetailTabs } from "@/components/app/GadaringDetailTabs";
import { InterestToggle } from "@/components/app/InterestToggle";
import { ReportIssueLink } from "@/components/app/disputes/ReportIssueLink";
import { RestrictedEventTeaser } from "@/components/app/RestrictedEventTeaser";
import { cn, formatEventDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const g = await getGadaring(id);
  if (!g) return { title: "Gadaring not found" };
  if ("restricted" in g) return { title: g.name };
  return { title: g.name, description: g.description?.slice(0, 160) };
}

export default async function GadaringPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const gadaring = await getGadaring(id);
  // getGadaring returns null for 404 and 403 (private) — both render as not found.
  if (!gadaring) notFound();

  // A MEMBERS_ONLY event the viewer can't fully see comes back as a 200 teaser
  // (id/name/bannerKey/category/dates/message/group only) — branch explicitly
  // rather than let the missing fields below render blank. See getGadaring().
  if ("restricted" in gadaring) {
    const bannerUrl = await resolveMediaUrl(gadaring.bannerKey);
    return <RestrictedEventTeaser event={gadaring} bannerUrl={bannerUrl} />;
  }

  const [tickets, roles, pingPoints, assignees, myApps, reviews, interest, user, bannerUrl] = await Promise.all([
    getTickets(id),
    getVolunteerConfig(id),
    getPingPoints(id),
    getAssignees(id),
    myApplications().catch(() => []),
    getEventReviews(id),
    getInterestStatus(id),
    requireUser(),
    resolveMediaUrl(gadaring.bannerKey),
  ]);

  // The viewer's volunteer application status for THIS event, if any.
  const myVolunteerStatus = myApps.find((a) => a.gadaring?.id === id)?.status ?? null;

  // Review gating, computed server-side (the panel is a client component).
  const isConvener = gadaring.convener?.id === user.id;
  const myPurchaseStatus = gadaring.myPurchase?.status ?? null;
  const canReview = myPurchaseStatus === "CHECKED_IN";
  // Best-effort: hide the form if we can see the viewer's own (non-anonymous)
  // review already listed; the 409 guard still covers anonymous/other pages.
  const alreadyReviewed = reviews.reviews.some((r) => r.reviewer?.id === user.id);

  // "Going" is derived from holding an active (non-cancelled) ticket — not a
  // tappable toggle. Interested is only offered when you're not going.
  const isGoing = !!gadaring.myPurchase && myPurchaseStatus !== "CANCELLED";

  const style = categoryStyle(gadaring.category);
  const Icon = style.icon;
  const isLive = gadaring.status === "ONGOING";

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <div className={cn("relative grid h-44 place-items-center overflow-hidden rounded-lg sm:h-56", style.bg)}>
        {bannerUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- matches ImageUpload; signed R2 URLs aren't in next/image remotePatterns
          <img src={bannerUrl} alt={gadaring.name} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <Icon className={cn("h-16 w-16", style.fg)} aria-hidden />
        )}
        <span className="absolute left-4 top-4 flex gap-2">
          {isLive ? <Pill tone="coral">Live now</Pill> : <Pill tone="neutral">{style.label}</Pill>}
          {gadaring.status === "CANCELLED" && <Pill tone="coral">Cancelled</Pill>}
        </span>
      </div>

      <header className="space-y-3">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">{gadaring.name}</h1>
        <div className="flex flex-col gap-1.5 text-sm text-muted">
          <span className="flex items-center gap-2"><CalendarDays className="h-4 w-4 shrink-0" aria-hidden /> {formatEventDate(gadaring.startDate)}</span>
          <span className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0" aria-hidden /> {gadaring.venue}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Pill tone="brand">{gadaring.isFree ? "Free entry" : "Paid"}</Pill>
          {roles.length > 0 && <Pill tone="volunteering">Volunteers needed</Pill>}
        </div>

        {isGoing ? (
          <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-attending">
            <CheckCircle2 className="h-4 w-4" aria-hidden /> You&apos;re going
          </p>
        ) : (
          <InterestToggle gadaringId={id} initialInterested={interest.interested} initialCount={interest.interestedCount} />
        )}
      </header>

      <GadaringDetailTabs
        gadaring={gadaring}
        tickets={tickets}
        roles={roles}
        pingPoints={pingPoints}
        assignees={assignees}
        myVolunteerStatus={myVolunteerStatus}
        reviews={reviews}
        canReview={canReview}
        alreadyReviewed={alreadyReviewed}
        isConvener={isConvener}
        myPurchaseStatus={myPurchaseStatus}
      />

      <div className="border-t border-hairline pt-4">
        <ReportIssueLink type="GENERAL" eventId={id} anchorLabel={gadaring.name}>
          Report an issue with this gadaring
        </ReportIssueLink>
      </div>
    </article>
  );
}
