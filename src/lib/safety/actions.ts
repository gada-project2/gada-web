"use server";
import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api/client";
import {
  updateIceLocation, getContactLocation, sendFindMe, respondFindMe,
} from "@/lib/api/map";
import type { IceLocation, FindMeAction } from "@/lib/api/types";

type Result = { ok: true } | { ok: false; error: string; gate?: boolean };

function fail(err: unknown): { ok: false; error: string; gate?: boolean } {
  if (err instanceof ApiError) {
    if (err.status === 403) return { ok: false, gate: true, error: err.message || "You're not authorised to do that." };
    return { ok: false, error: err.message };
  }
  return { ok: false, error: "Something went wrong. Please try again." };
}

// ── Live location sharing ─────────────────────────────────────────────────────
// Called repeatedly by the browser while sharing is active. The token stays
// server-side — coordinates are PATCHed through here, never direct from the page.
export async function updateLiveLocationAction(latitude: number, longitude: number): Promise<Result> {
  try {
    await updateIceLocation({ sharingEnabled: true, latitude, longitude });
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function stopSharingAction(): Promise<Result> {
  try {
    await updateIceLocation({ sharingEnabled: false });
    return { ok: true };
  } catch (err) { return fail(err); }
}

// ── Viewing a contact's location (consent enforced server-side) ────────────────
export async function getContactLocationAction(
  userId: string,
): Promise<{ ok: true; location: IceLocation | null } | { ok: false; error: string; gate?: boolean }> {
  try {
    return { ok: true, location: await getContactLocation(userId) };
  } catch (err) {
    if (err instanceof ApiError && err.status === 403) {
      return { ok: false, gate: true, error: "You're not authorised to view this person's location." };
    }
    return fail(err);
  }
}

// ── Find Me ───────────────────────────────────────────────────────────────────
export async function sendFindMeAction(receiverId: string, gadaringId?: string): Promise<Result> {
  try {
    await sendFindMe({ receiverId: receiverId.trim(), gadaringId: gadaringId?.trim() || undefined });
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function respondFindMeAction(requestId: string, action: FindMeAction): Promise<Result> {
  try {
    await respondFindMe(requestId, action);
    revalidatePath("/safety");
    return { ok: true };
  } catch (err) { return fail(err); }
}
