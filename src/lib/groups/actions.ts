"use server";
import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api/client";
import {
  createGroup, updateGroup, deleteGroup,
  joinGroup, leaveGroup, followGroup, unfollowGroup,
  updateGroupMemberRole, removeGroupMember,
} from "@/lib/api/groups";
import type { CreateGroupDto, UpdateGroupDto, UpdateMemberRoleDto } from "@/lib/api/types";

type Result = { ok: true } | { ok: false; error: string };

function fail(err: unknown): { ok: false; error: string } {
  if (err instanceof ApiError) {
    if (err.status === 403) return { ok: false, error: err.message || "You don't have permission to do that." };
    return { ok: false, error: err.message };
  }
  return { ok: false, error: "Something went wrong. Please try again." };
}

export async function createGroupAction(
  dto: CreateGroupDto,
): Promise<{ ok: true; id: string } | { ok: false; error: string; gate?: boolean }> {
  try {
    const group = await createGroup(dto);
    revalidatePath("/groups");
    return { ok: true, id: group.id };
  } catch (err) {
    if (err instanceof ApiError && err.status === 403) {
      const verification = err.code === "CONVENER_REQUIRED";
      return {
        ok: false,
        gate: true,
        error: verification
          ? "Your account needs convener verification before you can create groups."
          : "Group creation isn't enabled on your account yet.",
      };
    }
    return fail(err);
  }
}

export async function updateGroupAction(id: string, dto: UpdateGroupDto): Promise<Result> {
  try {
    await updateGroup(id, dto);
    revalidatePath(`/groups/${id}`);
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function deleteGroupAction(id: string): Promise<Result> {
  try {
    await deleteGroup(id);
    revalidatePath("/groups");
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function joinGroupAction(id: string): Promise<Result> {
  try {
    await joinGroup(id);
    revalidatePath(`/groups/${id}`);
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function leaveGroupAction(id: string): Promise<Result> {
  try {
    await leaveGroup(id);
    revalidatePath(`/groups/${id}`);
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function followGroupAction(id: string): Promise<Result> {
  try {
    await followGroup(id);
    revalidatePath(`/groups/${id}`);
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function unfollowGroupAction(id: string): Promise<Result> {
  try {
    await unfollowGroup(id);
    revalidatePath(`/groups/${id}`);
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function updateGroupMemberRoleAction(id: string, userId: string, dto: UpdateMemberRoleDto): Promise<Result> {
  try {
    await updateGroupMemberRole(id, userId, dto);
    revalidatePath(`/groups/${id}`);
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function removeGroupMemberAction(id: string, userId: string): Promise<Result> {
  try {
    await removeGroupMember(id, userId);
    revalidatePath(`/groups/${id}`);
    return { ok: true };
  } catch (err) { return fail(err); }
}
