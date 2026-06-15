"use server";
import { ApiError } from "@/lib/api/client";
import {
  getCircleMessages, getGadaringChat, getDirectThread,
  createCirclePoll, createGadaringPoll, respondToPoll, getPollResults,
} from "@/lib/api/chat";
import type { ChatMessage, Poll, PollResults, CreatePollDto } from "@/lib/api/types";

type PollResult = { ok: true; poll: Poll } | { ok: false; error: string };

function fail(err: unknown): { ok: false; error: string } {
  if (err instanceof ApiError) {
    if (err.status === 403) return { ok: false, error: err.message || "You don't have permission to do that." };
    return { ok: false, error: err.message };
  }
  return { ok: false, error: "Something went wrong. Please try again." };
}

// ── History loaders (called by ChatThread's polling query) ──────────────────
export async function loadCircleMessages(circleId: string): Promise<ChatMessage[]> {
  return getCircleMessages(circleId);
}
export async function loadGadaringChat(gadaringId: string): Promise<ChatMessage[]> {
  return getGadaringChat(gadaringId);
}
export async function loadDirectThread(userId: string): Promise<ChatMessage[]> {
  return getDirectThread(userId);
}

// ── Polls (only writable chat surface in REST) ──────────────────────────────
export async function createCirclePollAction(circleId: string, dto: CreatePollDto): Promise<PollResult> {
  try {
    return { ok: true, poll: await createCirclePoll(circleId, dto) };
  } catch (err) { return fail(err); }
}
export async function createGadaringPollAction(gadaringId: string, dto: CreatePollDto): Promise<PollResult> {
  try {
    return { ok: true, poll: await createGadaringPoll(gadaringId, dto) };
  } catch (err) { return fail(err); }
}
export async function respondPollAction(pollId: string, selectedOptions: string[]): Promise<{ ok: true; results: PollResults } | { ok: false; error: string }> {
  try {
    await respondToPoll(pollId, selectedOptions);
    return { ok: true, results: await getPollResults(pollId) };
  } catch (err) { return fail(err); }
}
export async function loadPollResults(pollId: string): Promise<PollResults | null> {
  try {
    return await getPollResults(pollId);
  } catch {
    return null;
  }
}
