import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarPlus } from "lucide-react";
import { getCircle, getCircleMedia, listCircleEvents } from "@/lib/api/circles";
import { resolveMediaUrl } from "@/lib/api/storage";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { GadaringCard } from "@/components/app/GadaringCard";
import { CircleMembers } from "@/components/app/CircleMembers";
import { ChatThread } from "@/components/chat/ChatThread";
import { loadCircleMessages, createCirclePollAction, sendCircleMessageAction } from "@/lib/chat/actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Circle" };

export default async function CircleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const circle = await getCircle(id);
  if (!circle) notFound();

  const [media, eventsPage] = await Promise.all([getCircleMedia(id), listCircleEvents(id)]);
  const bannerUrls = new Map(
    await Promise.all(
      eventsPage.items.map(async (e) => [e.id, await resolveMediaUrl(e.bannerKey)] as const),
    ),
  );

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/circles" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40 rounded">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Circles
      </Link>

      <header className="flex items-center gap-3">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-tint text-lg font-semibold text-brand-ink">
          {circle.name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{circle.name}</h1>
          <p className="text-sm text-muted">{circle.memberCount ?? circle.members?.length ?? 0} members</p>
        </div>
        {/* Any circle member can post an event under it (CirclesService#requireMember
            has no role check, unlike Groups' OWNER/ADMIN restriction) — this page
            itself is already member-gated (getCircle 403s a non-member to null,
            which 404s above), so no extra role check is needed here. */}
        <ButtonLink href={`/create?circleId=${circle.id}`} size="sm" variant="secondary">
          <CalendarPlus className="h-4 w-4" /> <span className="hidden sm:inline">Create event</span>
        </ButtonLink>
      </header>

      <div className="flex flex-wrap gap-2">
        {circle.membersCanSend === false && <Pill tone="neutral">Read-only for members</Pill>}
        {circle.membersCanInvite && <Pill tone="neutral">Members can invite</Pill>}
      </div>

      <ChatThread
        title="Circle chat"
        queryKey={["circle-messages", id]}
        loadMessages={loadCircleMessages.bind(null, id)}
        onSend={sendCircleMessageAction.bind(null, id)}
        onCreatePoll={createCirclePollAction.bind(null, id)}
      />

      <CircleMembers circle={circle} />

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-ink">Events</h2>
        {eventsPage.items.length === 0 ? (
          <EmptyState title="No events yet" description="Events posted under this circle will show up here." />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {eventsPage.items.map((e) => <GadaringCard key={e.id} gadaring={e} bannerUrl={bannerUrls.get(e.id)} />)}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-ink">Shared media</h2>
        {media.length === 0 ? (
          <p className="text-sm text-muted">No shared media yet.</p>
        ) : (
          <div className="space-y-2">
            {media.map((m) => (
              <Card key={m.id} className="p-3 text-sm text-ink">{m.content || "Media"}</Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
