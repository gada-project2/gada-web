import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarPlus, Users, Heart } from "lucide-react";
import { getGroup, listGroupMembers, listGroupEvents } from "@/lib/api/groups";
import { resolveMediaUrl } from "@/lib/api/storage";
import { requireUser } from "@/lib/auth/session";
import { Pill } from "@/components/ui/Pill";
import { ButtonLink } from "@/components/ui/Button";
import { GadaringCard } from "@/components/app/GadaringCard";
import { GroupActions } from "@/components/app/GroupActions";
import { GroupMembers } from "@/components/app/GroupMembers";
import { EmptyState } from "@/components/ui/EmptyState";
import { groupCategoryStyle } from "@/components/app/groupCategory";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const group = await getGroup(id);
  if (!group) return { title: "Group not found" };
  return { title: group.name, description: group.description?.slice(0, 160) };
}

export default async function GroupDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const group = await getGroup(id);
  if (!group) notFound();

  const [user, membersPage, eventsPage, photoUrl] = await Promise.all([
    requireUser(),
    listGroupMembers(id),
    listGroupEvents(id),
    resolveMediaUrl(group.photoKey),
  ]);

  const canCreateEvent = group.myRole === "OWNER" || group.myRole === "ADMIN";
  const style = groupCategoryStyle(group.category);
  const Icon = style.icon;

  const bannerUrls = new Map(
    await Promise.all(
      eventsPage.items.map(async (e) => [e.id, await resolveMediaUrl(e.bannerKey)] as const),
    ),
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/groups" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40 rounded">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Groups
      </Link>

      <div className={cn("relative grid h-40 place-items-center overflow-hidden rounded-lg sm:h-48", style.bg)}>
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- matches GadaringCard; signed R2 URLs aren't in next/image remotePatterns
          <img src={photoUrl} alt={group.name} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <Icon className={cn("h-14 w-14", style.fg)} aria-hidden />
        )}
        <span className="absolute left-4 top-4">
          <Pill tone="neutral">{style.label}</Pill>
        </span>
      </div>

      <header className="space-y-3">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">{group.name}</h1>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
          <span className="flex items-center gap-1.5"><Users className="h-4 w-4 shrink-0" aria-hidden /> {group.memberCount.toLocaleString()} members</span>
          <span className="flex items-center gap-1.5"><Heart className="h-4 w-4 shrink-0" aria-hidden /> {group.followerCount.toLocaleString()} followers</span>
        </div>
        {group.description && <p className="text-sm text-ink">{group.description}</p>}

        <div className="flex flex-wrap items-center gap-2">
          <GroupActions groupId={group.id} myRole={group.myRole} isFollowing={group.isFollowing} />
          {canCreateEvent && (
            <ButtonLink href={`/create?groupId=${group.id}`} size="sm" variant="secondary">
              <CalendarPlus className="h-4 w-4" /> Create event
            </ButtonLink>
          )}
        </div>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-ink">Events</h2>
        {eventsPage.items.length === 0 ? (
          <EmptyState title="No events yet" description="Events posted under this group will show up here." />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {eventsPage.items.map((e) => (
              <div key={e.id} className="relative">
                <GadaringCard gadaring={e} bannerUrl={bannerUrls.get(e.id)} />
                {/* Per-event visibility isn't returned by GET /groups/:id/events today
                    (EventsService#summary omits it) — only render the badge if a
                    future backend response includes it, rather than fabricating one. */}
                {"visibility" in e && (e as { visibility?: string }).visibility === "MEMBERS_ONLY" && (
                  <span className="absolute bottom-3 right-3"><Pill tone="neutral">Members only</Pill></span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-ink">Members · {group.memberCount.toLocaleString()}</h2>
        <GroupMembers
          groupId={group.id}
          members={membersPage.items}
          myUserId={user.id}
          isOwner={group.myRole === "OWNER"}
        />
      </section>
    </div>
  );
}
