import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCircle, getCircleMedia } from "@/lib/api/circles";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { CircleMembers } from "@/components/app/CircleMembers";
import { ChatThread } from "@/components/chat/ChatThread";
import { loadCircleMessages, createCirclePollAction, sendCircleMessageAction } from "@/lib/chat/actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Circle" };

export default async function CircleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const circle = await getCircle(id);
  if (!circle) notFound();

  const media = await getCircleMedia(id);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/circles" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40 rounded">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Circles
      </Link>

      <header className="flex items-center gap-3">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-tint text-lg font-semibold text-brand-ink">
          {circle.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{circle.name}</h1>
          <p className="text-sm text-muted">{circle.memberCount ?? circle.members?.length ?? 0} members</p>
        </div>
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
