"use client";
import { useState, useTransition } from "react";
import { Bell, Ticket, Receipt, HeartHandshake, MessageSquare, CalendarDays, MapPin, type LucideIcon } from "lucide-react";
import type { Notification } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { markReadAction, markAllReadAction } from "@/lib/notifications/actions";
import { cn, formatEventDateShort } from "@/lib/utils";

function iconFor(type: string): LucideIcon {
  const t = type.toUpperCase();
  if (t.includes("TICKET")) return Ticket;
  if (t.includes("PAYMENT")) return Receipt;
  if (t.includes("VOLUNTEER")) return HeartHandshake;
  if (t.includes("CIRCLE") || t.includes("CHAT") || t.includes("MESSAGE")) return MessageSquare;
  if (t.includes("GADARING") || t.includes("EVENT")) return CalendarDays;
  if (t.includes("FIND_ME") || t.includes("LOCATION") || t.includes("SAFETY")) return MapPin;
  return Bell;
}

export function NotificationList({ initial }: { initial: Notification[] }) {
  const [items, setItems] = useState(initial);
  const [pending, startTransition] = useTransition();
  const anyUnread = items.some((n) => !n.read);

  function markOne(id: string) {
    setItems((arr) => arr.map((n) => (n.id === id ? { ...n, read: true } : n)));
    startTransition(async () => { await markReadAction(id); });
  }

  function markAll() {
    setItems((arr) => arr.map((n) => ({ ...n, read: true })));
    startTransition(async () => { await markAllReadAction(); });
  }

  return (
    <div className="space-y-3">
      {anyUnread && (
        <div className="flex justify-end">
          <Button variant="secondary" size="sm" onClick={markAll} disabled={pending}>Mark all read</Button>
        </div>
      )}
      <div className="space-y-2">
        {items.map((n) => {
          const Icon = iconFor(n.type);
          return (
            <Card
              key={n.id}
              className={cn("flex items-start gap-3 p-4 transition-colors", n.read ? "" : "border-brand/40 bg-brand-tint/30")}
            >
              <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full", n.read ? "bg-hairline text-muted" : "bg-brand-tint text-brand-ink")}>
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className={cn("text-sm", n.read ? "font-medium text-ink" : "font-semibold text-ink")}>{n.title}</p>
                  {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-brand" aria-label="Unread" />}
                </div>
                <p className="mt-0.5 text-sm text-muted">{n.body}</p>
                <p className="mt-1 text-xs text-faint">{formatEventDateShort(n.createdAt)}</p>
              </div>
              {!n.read && (
                <button
                  onClick={() => markOne(n.id)}
                  disabled={pending}
                  className="shrink-0 text-xs font-medium text-brand-ink hover:underline outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded disabled:opacity-50"
                >
                  Mark read
                </button>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
