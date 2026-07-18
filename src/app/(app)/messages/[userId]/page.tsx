import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ChatThread } from "@/components/chat/ChatThread";
import { loadDirectThread, sendDirectMessageAction } from "@/lib/chat/actions";
import { getDirectThreadParticipants } from "@/lib/api/chat";
import { getUserPublic } from "@/lib/api/users";
import { resolveMediaUrl } from "@/lib/api/storage";
import { requireUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Direct message" };

export default async function DmThreadPage({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  const me = await requireUser();

  // Identity for the header: prefer the participants the thread already returns;
  // fall back to the public profile for a brand-new thread with no messages yet.
  let other = (await getDirectThreadParticipants(userId).catch(() => [])).find((p) => p.id !== me.id) ?? null;
  if (!other) other = await getUserPublic(userId).catch(() => null);

  const name = other?.displayName?.trim() || "Direct message";
  const avatarUrl = await resolveMediaUrl(other?.photoKey);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/messages" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40 rounded">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Messages
      </Link>

      <ChatThread
        title={name}
        avatarUrl={avatarUrl}
        queryKey={["dm", userId]}
        loadMessages={loadDirectThread.bind(null, userId)}
        onSend={sendDirectMessageAction.bind(null, userId)}
      />
    </div>
  );
}
