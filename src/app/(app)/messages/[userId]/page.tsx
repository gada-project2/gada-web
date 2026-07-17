import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ChatThread } from "@/components/chat/ChatThread";
import { loadDirectThread, sendDirectMessageAction } from "@/lib/chat/actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Direct message" };

export default async function DmThreadPage({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/messages" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40 rounded">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Messages
      </Link>

      <ChatThread title="Direct message" queryKey={["dm", userId]} loadMessages={loadDirectThread.bind(null, userId)} onSend={sendDirectMessageAction.bind(null, userId)} />
    </div>
  );
}
