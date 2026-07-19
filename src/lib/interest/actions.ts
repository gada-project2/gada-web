"use server";
import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api/client";
import { setInterest, type InterestStatus } from "@/lib/api/interest";

export type InterestResult =
  | { ok: true; interested: boolean; interestedCount: number }
  | { ok: false; error: string };

/** Toggle the viewer's interest in an event. `interested` is the desired state. */
export async function setInterestAction(gadaringId: string, interested: boolean): Promise<InterestResult> {
  try {
    const status: InterestStatus = await setInterest(gadaringId, interested);
    revalidatePath(`/events/${gadaringId}`);
    return { ok: true, interested: status.interested, interestedCount: status.interestedCount };
  } catch (err) {
    if (err instanceof ApiError) {
      if (err.code === "ALREADY_GOING") return { ok: false, error: "You already have a ticket for this gadaring." };
      return { ok: false, error: err.message || "Couldn't update. Please try again." };
    }
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}
