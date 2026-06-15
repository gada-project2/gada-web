"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api/client";
import {
  createCircle, updateCircle, deleteCircle, addCircleMember, removeCircleMember, leaveCircle,
} from "@/lib/api/circles";
import type { CreateCircleDto, UpdateCircleDto } from "@/lib/api/types";

type Result = { ok: true } | { ok: false; error: string };

function fail(err: unknown): { ok: false; error: string } {
  if (err instanceof ApiError) {
    if (err.status === 403) return { ok: false, error: err.message || "You don't have permission to do that." };
    return { ok: false, error: err.message };
  }
  return { ok: false, error: "Something went wrong. Please try again." };
}

export async function createCircleAction(dto: CreateCircleDto): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  try {
    const circle = await createCircle(dto);
    revalidatePath("/circles");
    return { ok: true, id: circle.id };
  } catch (err) { return fail(err); }
}

export async function updateCircleAction(id: string, dto: UpdateCircleDto): Promise<Result> {
  try {
    await updateCircle(id, dto);
    revalidatePath(`/circles/${id}`);
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function addMemberAction(id: string, userId: string): Promise<Result> {
  try {
    await addCircleMember(id, userId.trim());
    revalidatePath(`/circles/${id}`);
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function removeMemberAction(id: string, userId: string): Promise<Result> {
  try {
    await removeCircleMember(id, userId);
    revalidatePath(`/circles/${id}`);
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function leaveCircleAction(id: string): Promise<{ ok: false; error: string } | void> {
  try {
    await leaveCircle(id);
  } catch (err) { return fail(err); }
  revalidatePath("/circles");
  redirect("/circles");
}

export async function deleteCircleAction(id: string): Promise<{ ok: false; error: string } | void> {
  try {
    await deleteCircle(id);
  } catch (err) { return fail(err); }
  revalidatePath("/circles");
  redirect("/circles");
}
