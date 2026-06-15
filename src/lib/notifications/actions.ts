"use server";
import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api/client";
import { markNotificationRead, markAllNotificationsRead, getUnreadCount } from "@/lib/api/notifications";

type Result = { ok: true } | { ok: false; error: string };

function fail(err: unknown): { ok: false; error: string } {
  if (err instanceof ApiError) return { ok: false, error: err.message };
  return { ok: false, error: "Something went wrong. Please try again." };
}

export async function markReadAction(id: string): Promise<Result> {
  try {
    await markNotificationRead(id);
    revalidatePath("/notifications");
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function markAllReadAction(): Promise<Result> {
  try {
    await markAllNotificationsRead();
    revalidatePath("/notifications");
    return { ok: true };
  } catch (err) { return fail(err); }
}

// Polled by the NotificationBell.
export async function loadUnreadCount(): Promise<number> {
  try {
    return await getUnreadCount();
  } catch {
    return 0;
  }
}
