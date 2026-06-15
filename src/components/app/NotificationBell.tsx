"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { loadUnreadCount } from "@/lib/notifications/actions";

export function NotificationBell() {
  // Poll the unread count (no push on web) — refresh on interval + window focus.
  const { data } = useQuery({
    queryKey: ["unread-count"],
    queryFn: loadUnreadCount,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });
  const count = data ?? 0;

  return (
    <Link
      href="/notifications"
      aria-label={count > 0 ? `Notifications, ${count} unread` : "Notifications"}
      className="relative grid h-9 w-9 place-items-center rounded-full text-muted outline-none transition-colors hover:bg-hairline/60 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40"
    >
      <Bell className="h-5 w-5" />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-coral px-1 text-[10px] font-semibold text-white">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
}
