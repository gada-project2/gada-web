"use server";
import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api/client";
import { createDispute, getDispute, postDisputeMessage } from "@/lib/api/disputes";
import type { CreateDisputeDto, DisputeDetail } from "@/lib/api/types";

export type FileDisputeResult = { ok: true; id: string } | { ok: false; error: string };

/**
 * File a dispute. Translates the backend's ownership/anchor error codes into the
 * same distinct, actionable copy the mobile app uses.
 */
export async function fileDisputeAction(input: CreateDisputeDto): Promise<FileDisputeResult> {
  try {
    const dispute = await createDispute(input);
    revalidatePath("/disputes");
    return { ok: true, id: dispute.id };
  } catch (err) {
    if (err instanceof ApiError) {
      switch (err.code) {
        case "NOT_YOUR_PURCHASE":
          return { ok: false, error: "This purchase isn’t on your account, so you can’t dispute it. Open the ticket from My tickets and try again." };
        case "NOT_YOUR_PAYOUT":
          return { ok: false, error: "This payout isn’t on your account, so you can’t dispute it." };
        case "DISPUTE_ANCHOR_REQUIRED":
          return { ok: false, error: "This report has to be started from the specific item. Open it and choose “Report an issue”." };
        case "NOT_FOUND":
          return { ok: false, error: "We couldn’t find the item this report is about — it may have been removed." };
        default:
          return { ok: false, error: err.message || "Couldn’t submit your report. Please try again." };
      }
    }
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

export type PostMessageResult = { ok: true } | { ok: false; error: string };

/** Post a message to a dispute thread. DISPUTE_CLOSED (terminal) is surfaced as
 *  clear copy, though the composer is already hidden proactively on terminal
 *  disputes so this is a backstop, not the primary guard. */
export async function postDisputeMessageAction(id: string, body: string): Promise<PostMessageResult> {
  const trimmed = body.trim();
  if (!trimmed) return { ok: false, error: "Write a message first." };
  try {
    await postDisputeMessage(id, trimmed);
    return { ok: true };
  } catch (err) {
    if (err instanceof ApiError) {
      if (err.code === "DISPUTE_CLOSED") {
        return { ok: false, error: "This dispute is closed to new messages. Please file a new dispute if you have a further issue." };
      }
      if (err.status === 404) return { ok: false, error: "This dispute isn’t available." };
      return { ok: false, error: err.message || "Couldn’t send your message. Please try again." };
    }
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

/** Re-read a dispute + thread — powers the thread's live refetch (poll + after
 *  send), mirroring the ChatThread polling pattern. */
export async function loadDispute(id: string): Promise<DisputeDetail | null> {
  return getDispute(id);
}
