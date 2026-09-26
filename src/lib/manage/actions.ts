"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api/client";
import { getGadaring } from "@/lib/api/gadarings";
import {
  createGadaring, updateGadaring, publishGadaring, cancelGadaring, repeatGadaring,
  createTicketTier, updateTicketTier, deleteTicketTier,
  addPingPoint, deletePingPoint, addAssignee, removeAssignee,
} from "@/lib/api/manage";
import type {
  CreateGadaringDto, UpdateGadaringDto, CreateTicketDto, UpdateTicketDto,
  CreatePingPointDto, CreateAssigneeDto,
} from "@/lib/api/types";

type Result = { ok: true } | { ok: false; error: string };

// Normalise errors; ownership/permission 403s surface the server message.
function fail(err: unknown): { ok: false; error: string } {
  if (err instanceof ApiError) {
    if (err.status === 403) return { ok: false, error: err.message || "You don't have permission to do that." };
    return { ok: false, error: err.message };
  }
  return { ok: false, error: "Something went wrong. Please try again." };
}

// ── Create (gadaring draft + initial tiers) ─────────────────────────────────
export async function createGadaringAction(
  gadaring: CreateGadaringDto,
  tiers: CreateTicketDto[],
): Promise<{ ok: true; id: string } | { ok: false; error: string; gate?: boolean }> {
  let created;
  try {
    created = await createGadaring(gadaring);
  } catch (err) {
    // Only the convener gate replaces the whole form with HostingNotEnabled.
    // The real code (verified against gada-api src/events/events.service.ts
    // #assertConvener) is CONVENER_REQUIRED, NOT "CONVENER_VERIFICATION_REQUIRED"
    // — the old check here never matched, so this gate silently never fired with
    // its intended message. Every OTHER 403 (NOT_GROUP_ADMIN, NOT_CIRCLE_MEMBER,
    // CIRCLE_AND_GROUP_EXCLUSIVE, …) is a normal inline form error, not a reason
    // to swap in the NIN-verification screen — a circleId submission in
    // particular skips assertConvener entirely, so CONVENER_REQUIRED can never
    // fire for it; a stray 403 there is a real membership/exclusivity problem.
    if (err instanceof ApiError && err.status === 403 && err.code === "CONVENER_REQUIRED") {
      return {
        ok: false,
        gate: true,
        error: "Your account needs convener verification before you can host events.",
      };
    }
    return fail(err);
  }

  // Best-effort: create the initial tiers. The draft already exists, so tier
  // failures don't block — the convener can fix tiers on the manage page.
  for (const tier of tiers) {
    try { await createTicketTier(created.id, tier); } catch { /* surfaced on manage page */ }
  }

  revalidatePath("/manage");
  return { ok: true, id: created.id };
}

// ── Edit basics ─────────────────────────────────────────────────────────────
export async function updateGadaringAction(id: string, dto: UpdateGadaringDto): Promise<Result> {
  try {
    await updateGadaring(id, dto);
    revalidatePath(`/manage/${id}`);
    return { ok: true };
  } catch (err) { return fail(err); }
}

// ── Lifecycle ───────────────────────────────────────────────────────────────
export async function publishAction(id: string): Promise<Result> {
  try {
    await publishGadaring(id);
    revalidatePath(`/manage/${id}`); revalidatePath("/manage");
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function cancelAction(id: string): Promise<Result> {
  try {
    await cancelGadaring(id);
    revalidatePath(`/manage/${id}`); revalidatePath("/manage");
    return { ok: true };
  } catch (err) { return fail(err); }
}

// Repeat clones the event with new dates → new draft, then opens it.
export async function repeatAction(id: string, startDateTime: string, endDateTime: string): Promise<{ ok: false; error: string } | void> {
  let newId: string;
  try {
    const g = await getGadaring(id);
    if (!g) return { ok: false, error: "Couldn't find the event to repeat." };
    // Repeat is only reachable from the manage page for an event the caller owns —
    // the restricted teaser is only ever returned to non-owner viewers, so this
    // should never actually hit, but narrow the type honestly rather than assert.
    if ("restricted" in g) return { ok: false, error: "Couldn't find the event to repeat." };
    const dto: CreateGadaringDto = {
      name: g.name,
      category: g.category,
      type: g.visibility,
      startDate: startDateTime,
      endDate: endDateTime,
      venue: g.venue,
      // Response carries `isFree`/`additionalInfo`/`volunteerConfig`; map back to
      // the create DTO's request field names.
      ticketKind: g.isFree ? "FREE" : "PAID",
      description: g.description,
      latitude: g.latitude,
      longitude: g.longitude,
      maxAttendees: g.maxAttendees ?? undefined,
      dressCode: g.dressCode,
      fyis: g.additionalInfo ?? undefined,
      volunteerEnabled: g.volunteerConfig != null,
    };
    const created = await repeatGadaring(id, dto);
    newId = created.id;
  } catch (err) { return fail(err); }
  revalidatePath("/manage");
  redirect(`/manage/${newId}`);
}

// ── Ticket tiers ────────────────────────────────────────────────────────────
export async function createTierAction(gadaringId: string, dto: CreateTicketDto): Promise<Result> {
  try { await createTicketTier(gadaringId, dto); revalidatePath(`/manage/${gadaringId}`); return { ok: true }; }
  catch (err) { return fail(err); }
}
export async function updateTierAction(gadaringId: string, ticketId: string, dto: UpdateTicketDto): Promise<Result> {
  try { await updateTicketTier(gadaringId, ticketId, dto); revalidatePath(`/manage/${gadaringId}`); return { ok: true }; }
  catch (err) { return fail(err); }
}
export async function deleteTierAction(gadaringId: string, ticketId: string): Promise<Result> {
  try { await deleteTicketTier(gadaringId, ticketId); revalidatePath(`/manage/${gadaringId}`); return { ok: true }; }
  catch (err) { return fail(err); }
}

// ── Ping points ─────────────────────────────────────────────────────────────
export async function addPingPointAction(gadaringId: string, dto: CreatePingPointDto): Promise<Result> {
  try { await addPingPoint(gadaringId, dto); revalidatePath(`/manage/${gadaringId}`); return { ok: true }; }
  catch (err) { return fail(err); }
}
export async function deletePingPointAction(gadaringId: string, ppId: string): Promise<Result> {
  try { await deletePingPoint(gadaringId, ppId); revalidatePath(`/manage/${gadaringId}`); return { ok: true }; }
  catch (err) { return fail(err); }
}

// ── Assignees ───────────────────────────────────────────────────────────────
export async function addAssigneeAction(gadaringId: string, dto: CreateAssigneeDto): Promise<Result> {
  try { await addAssignee(gadaringId, dto); revalidatePath(`/manage/${gadaringId}`); return { ok: true }; }
  catch (err) { return fail(err); }
}
export async function removeAssigneeAction(gadaringId: string, assigneeId: string): Promise<Result> {
  try { await removeAssignee(gadaringId, assigneeId); revalidatePath(`/manage/${gadaringId}`); return { ok: true }; }
  catch (err) { return fail(err); }
}
