"use server";
import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api/client";
import {
  initVolunteerConfig, createVolunteerRole, updateVolunteerRole, deleteVolunteerRole,
  applyVolunteer, reviewApplication,
} from "@/lib/api/volunteers";
import type { CreateVolunteerRoleDto, UpdateVolunteerRoleDto, ApplyVolunteerDto } from "@/lib/api/types";

type Result = { ok: true } | { ok: false; error: string };

function fail(err: unknown): { ok: false; error: string } {
  if (err instanceof ApiError) {
    if (err.status === 403) return { ok: false, error: err.message || "You don't have permission to do that." };
    return { ok: false, error: err.message };
  }
  return { ok: false, error: "Something went wrong. Please try again." };
}

export async function applyVolunteerAction(gadaringId: string, dto: ApplyVolunteerDto): Promise<Result> {
  try {
    await applyVolunteer(gadaringId, dto);
    revalidatePath(`/events/${gadaringId}`);
    revalidatePath("/volunteering");
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function initConfigAction(gadaringId: string): Promise<Result> {
  try {
    await initVolunteerConfig(gadaringId);
    revalidatePath(`/manage/${gadaringId}/volunteers`);
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function createRoleAction(gadaringId: string, dto: CreateVolunteerRoleDto): Promise<Result> {
  try {
    await createVolunteerRole(gadaringId, dto);
    revalidatePath(`/manage/${gadaringId}/volunteers`);
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function updateRoleAction(gadaringId: string, roleId: string, dto: UpdateVolunteerRoleDto): Promise<Result> {
  try {
    await updateVolunteerRole(gadaringId, roleId, dto);
    revalidatePath(`/manage/${gadaringId}/volunteers`);
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function deleteRoleAction(gadaringId: string, roleId: string): Promise<Result> {
  try {
    await deleteVolunteerRole(gadaringId, roleId);
    revalidatePath(`/manage/${gadaringId}/volunteers`);
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function reviewApplicationAction(gadaringId: string, appId: string, action: "approve" | "reject"): Promise<Result> {
  try {
    await reviewApplication(gadaringId, appId, { action });
    revalidatePath(`/manage/${gadaringId}/volunteers`);
    return { ok: true };
  } catch (err) { return fail(err); }
}
