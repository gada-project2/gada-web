import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquare, Users, ChevronRight } from "lucide-react";
import { getDirectThreads } from "@/lib/api/chat";
import { listCircles } from "@/lib/api/circles";
import { resolveMediaUrl } from "@/lib/api/storage";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatEventDateShort } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage() {
  const [dms, circles] = await Promise.all([
    getDirectThreads().catch(() => []),
    listCircles().catch(() => []),
  ]);

  // Resolve each DM partner's avatar (private R2 key → signed URL) server-side,
  // keyed by the thread's stable dmThreadKey.
  const dmAvatars = new Map(
    await Promise.all(dms.map(async (t) => [t.dmThreadKey, await resolveMediaUrl(t.otherUser.photoKey)] as const)),
  );

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Messages</h1>
        <p className="text-sm text-muted">Your direct messages and circle chats.</p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-faint">Direct messages</h2>
        {dms.length === 0 ? (
          <EmptyState icon={MessageSquare} title="No direct messages" description="Your one-to-one conversations will appear here." />
        ) : (
          <div className="space-y-3">
            {dms.map((t) => {
              const name = t.otherUser.displayName?.trim() || "Conversation";
              const userId = t.otherUser.id;
              const avatarUrl = dmAvatars.get(t.dmThreadKey);
              return (
                <Link key={t.dmThreadKey} href={`/messages/${userId}`} className="block outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded-lg">
                  <Card className="flex items-center gap-3 p-4 transition-colors hover:border-hairline-strong">
                    {avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- signed R2 URL, not an optimisable asset
                      <img src={avatarUrl} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
                    ) : (
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-hairline text-sm font-semibold text-muted">{name.charAt(0).toUpperCase()}</div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-1 font-semibold text-ink">{name}</h3>
                      <p className="line-clamp-1 text-sm text-muted">
                        {t.lastMessage?.content
                          ?? (t.lastMessage?.type === "IMAGE" ? "📷 Photo" : null)
                          ?? (t.lastMessage?.type === "POLL" ? "📊 Poll" : null)
                          ?? "No messages yet"}
                        {t.lastMessage?.createdAt ? ` · ${formatEventDateShort(t.lastMessage.createdAt)}` : ""}
                      </p>
                    </div>
                    <ChevronRight className="h-5 w-5 shrink-0 text-faint" aria-hidden />
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-faint">Circle chats</h2>
          <Link href="/circles" className="text-sm font-medium text-brand-ink hover:underline">All circles →</Link>
        </div>
        {circles.length === 0 ? (
          <EmptyState icon={Users} title="No circles yet" description="Create a circle to start a group chat." />
        ) : (
          <div className="space-y-3">
            {circles.map((c) => (
              <Link key={c.id} href={`/circles/${c.id}`} className="block outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded-lg">
                <Card className="flex items-center gap-3 p-4 transition-colors hover:border-hairline-strong">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-tint text-sm font-semibold text-brand-ink">{c.name.charAt(0).toUpperCase()}</div>
                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-1 font-semibold text-ink">{c.name}</h3>
                    <p className="line-clamp-1 text-sm text-muted">
                      {c.lastMessage?.content
                        ?? (c.lastMessage?.type === "IMAGE" ? "📷 Photo" : null)
                        ?? (c.lastMessage?.type === "POLL" ? "📊 Poll" : null)
                        ?? `${c.memberCount ?? 0} members`}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-faint" aria-hidden />
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
