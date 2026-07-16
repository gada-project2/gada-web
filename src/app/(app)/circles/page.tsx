import type { Metadata } from "next";
import Link from "next/link";
import { Users, ChevronRight } from "lucide-react";
import { listCircles } from "@/lib/api/circles";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { CreateCircle } from "@/components/app/CreateCircle";
import { formatEventDateShort } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Circles" };

export default async function CirclesPage() {
  const circles = await listCircles();

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Circles</h1>
          <p className="text-sm text-muted">Your group chats and communities.</p>
        </div>
        <CreateCircle />
      </header>

      {circles.length === 0 ? (
        <EmptyState icon={Users} title="No circles yet" description="Create a circle to chat with a group." />
      ) : (
        <div className="space-y-3">
          {circles.map((c) => (
            <Link key={c.id} href={`/circles/${c.id}`} className="block outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded-lg">
              <Card className="flex items-center gap-3 p-4 transition-colors hover:border-hairline-strong">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-tint text-sm font-semibold text-brand-ink">
                  {c.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="line-clamp-1 font-semibold text-ink">{c.name}</h3>
                  <p className="line-clamp-1 text-sm text-muted">
                    {c.lastMessage?.content
                      ?? (c.lastMessage?.type === "IMAGE" ? "📷 Photo" : null)
                      ?? (c.lastMessage?.type === "POLL" ? "📊 Poll" : null)
                      ?? `${c.memberCount ?? 0} members`}
                    {c.lastMessage?.createdAt ? ` · ${formatEventDateShort(c.lastMessage.createdAt)}` : ""}
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-faint" aria-hidden />
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
