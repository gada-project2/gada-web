"use server";
import { revalidatePath } from "next/cache";
import { apiFetch, ApiError } from "@/lib/api/client";
import { getEventReviews } from "@/lib/api/gadarings";
import { getTokens } from "@/lib/auth/session";
import type { CreateReviewDto, GadaringReview, GadaringReviewsPage } from "@/lib/api/types";

const enc = encodeURIComponent;
async function token() {
  return (await getTokens()).accessToken;
}

type Result = { ok: true } | { ok: false; error: string };

/**
 * POST /events/:id/reviews. Guarded server-side to a CHECKED_IN attendee who
 * hasn't reviewed yet — we translate those guards into clear inline copy.
 */
export async function submitReviewAction(gadaringId: string, dto: CreateReviewDto): Promise<Result> {
  try {
    await apiFetch<GadaringReview>(`/events/${enc(gadaringId)}/reviews`, {
      method: "POST",
      body: dto,
      token: await token(),
    });
    revalidatePath(`/events/${gadaringId}`);
    return { ok: true };
  } catch (err) {
    if (err instanceof ApiError) {
      if (err.status === 409) return { ok: false, error: "You've already reviewed this gadaring" };
      if (err.status === 403) return { ok: false, error: "Only checked-in attendees can leave a review" };
      return { ok: false, error: err.message || "Couldn't post your review. Please try again." };
    }
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

/**
 * PATCH /events/:id/reviews/:reviewId/reply — convener only (backend enforces;
 * the UI also hides this unless the viewer is the convener). 400 = already replied.
 */
export async function replyToReviewAction(gadaringId: string, reviewId: string, reply: string): Promise<Result> {
  const trimmed = reply.trim();
  if (!trimmed) return { ok: false, error: "Write a reply first." };
  try {
    await apiFetch(`/events/${enc(gadaringId)}/reviews/${enc(reviewId)}/reply`, {
      method: "PATCH",
      body: { reply: trimmed },
      token: await token(),
    });
    revalidatePath(`/events/${gadaringId}`);
    return { ok: true };
  } catch (err) {
    if (err instanceof ApiError) {
      if (err.status === 400) return { ok: false, error: "This review already has a reply." };
      if (err.status === 403) return { ok: false, error: "Only the convener can reply." };
      return { ok: false, error: err.message || "Couldn't post your reply. Please try again." };
    }
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

/** Fetch a specific reviews page — powers in-tab pagination without a nav. */
export async function loadEventReviews(gadaringId: string, page: number): Promise<GadaringReviewsPage> {
  return getEventReviews(gadaringId, { page });
}
