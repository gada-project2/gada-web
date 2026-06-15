import "server-only";
import { apiFetch, apiList } from "@/lib/api/client";
import { getTokens } from "@/lib/auth/session";
import type { Notification, Paginated } from "@/lib/api/types";

async function token() {
  return (await getTokens()).accessToken;
}
const enc = encodeURIComponent;

// NOTE: FCM device-token endpoints are intentionally NOT used (mobile push is
// out of scope for web).

export async function listNotifications(opts: { read?: boolean; page?: number; perPage?: number } = {}): Promise<Paginated<Notification>> {
  const p = new URLSearchParams();
  if (opts.read !== undefined) p.set("read", String(opts.read));
  p.set("page", String(opts.page ?? 1));
  p.set("perPage", String(opts.perPage ?? 20));
  const { items, meta } = await apiList<Notification>(`/notifications?${p.toString()}`, { token: await token() });
  return {
    items,
    total: meta?.total ?? items.length,
    page: meta?.page ?? opts.page ?? 1,
    perPage: meta?.perPage ?? opts.perPage ?? 20,
  };
}

export async function getUnreadCount(): Promise<number> {
  const data = await apiFetch<{ unreadCount?: number } | number>(`/notifications/unread-count`, { token: await token() });
  if (typeof data === "number") return data;
  return data?.unreadCount ?? 0;
}

export async function markNotificationRead(id: string): Promise<void> {
  await apiFetch(`/notifications/${enc(id)}/read`, { method: "PATCH", token: await token() });
}

export async function markAllNotificationsRead(): Promise<void> {
  await apiFetch(`/notifications/read-all`, { method: "PATCH", token: await token() });
}
