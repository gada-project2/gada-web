"use server";
import { apiFetch, ApiError } from "@/lib/api/client";
import { getTokens } from "@/lib/auth/session";
import type { Purchase } from "@/lib/api/types";

export type CheckInStatus = "checked_in" | "already" | "invalid" | "wrong_event" | "error";
export type CheckInResult = {
  ok: boolean;
  status: CheckInStatus;
  attendee?: { name: string; tier: string };
  message: string;
};

const enc = encodeURIComponent;
async function token() {
  return (await getTokens()).accessToken;
}

function attendeeOf(p: Purchase | undefined): { name: string; tier: string } | undefined {
  if (!p) return undefined;
  return {
    name: p.holderName?.trim() || p.gadaring?.convener?.displayName || "Attendee",
    tier: p.ticketTier?.name ?? "Ticket",
  };
}

// Map any API failure to a typed result — never throw to the client.
function mapError(err: unknown): CheckInResult {
  if (err instanceof ApiError) {
    const msg = (err.message || "").toLowerCase();
    const code = (err.code || "").toUpperCase();
    if (err.status === 400) {
      if (code.includes("ALREADY") || msg.includes("already")) {
        return { ok: false, status: "already", message: "Already checked in" };
      }
      if (code.includes("EVENT") || msg.includes("wrong") || msg.includes("does not belong") || msg.includes("mismatch")) {
        return { ok: false, status: "wrong_event", message: "Ticket is for a different event" };
      }
      return { ok: false, status: "invalid", message: "Invalid or expired ticket" };
    }
    if (err.status === 404) return { ok: false, status: "wrong_event", message: "Ticket or event not found" };
    if (err.status === 401 || err.status === 403) {
      return { ok: false, status: "error", message: "You're not authorised to check in for this event" };
    }
    return { ok: false, status: "error", message: err.message || "Check-in failed" };
  }
  return { ok: false, status: "error", message: "Something went wrong. Try again." };
}

export async function checkInByQr(gadaringId: string, qrToken: string): Promise<CheckInResult> {
  const trimmed = qrToken.trim();
  if (!trimmed) return { ok: false, status: "invalid", message: "Empty QR code" };
  try {
    const p = await apiFetch<Purchase>(`/gadarings/${enc(gadaringId)}/checkin/qr`, {
      method: "POST",
      body: { qrToken: trimmed },
      token: await token(),
    });
    const attendee = attendeeOf(p);
    return { ok: true, status: "checked_in", attendee, message: `Checked in${attendee ? ` — ${attendee.name}` : ""}` };
  } catch (err) {
    return mapError(err);
  }
}

export async function checkInByPurchaseId(gadaringId: string, purchaseId: string): Promise<CheckInResult> {
  const trimmed = purchaseId.trim();
  if (!trimmed) return { ok: false, status: "invalid", message: "Enter a purchase ID" };
  try {
    const p = await apiFetch<Purchase>(`/gadarings/${enc(gadaringId)}/checkin`, {
      method: "POST",
      body: { purchaseId: trimmed },
      token: await token(),
    });
    const attendee = attendeeOf(p);
    return { ok: true, status: "checked_in", attendee, message: `Checked in${attendee ? ` — ${attendee.name}` : ""}` };
  } catch (err) {
    return mapError(err);
  }
}
