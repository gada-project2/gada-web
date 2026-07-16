"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api/client";
import { clearSession } from "@/lib/auth/session";
import {
  updateProfile, addIceContact, removeIceContact,
  upsertVolunteerProfile, updatePrivacy, deleteAccount, verifyConvener,
} from "@/lib/api/account";
import type {
  UpdateProfileDto, CreateIceContactDto, UpdateVolunteerProfileDto, UpdatePrivacyDto,
} from "@/lib/api/types";

type Result = { ok: true } | { ok: false; error: string };

function fail(err: unknown): { ok: false; error: string } {
  if (err instanceof ApiError) {
    if (err.status === 409) return { ok: false, error: err.message || "You can only have 3 emergency contacts." };
    if (err.status === 403) return { ok: false, error: err.message || "You don't have permission to do that." };
    return { ok: false, error: err.message };
  }
  return { ok: false, error: "Something went wrong. Please try again." };
}

export async function updateProfileAction(dto: UpdateProfileDto): Promise<Result> {
  try {
    await updateProfile(dto);
    revalidatePath("/profile");
    return { ok: true };
  } catch (err) { return fail(err); }
}

// Unlock hosting: NIN + DOB → backend flips `canConvene`. Revalidate the layout
// so the user/capabilities (Host button, gated pages) refresh everywhere.
export async function verifyConvenerAction(nin: string, dateOfBirth: string): Promise<Result> {
  try {
    await verifyConvener({ nin, dateOfBirth });
    revalidatePath("/create");
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (err) {
    if (err instanceof ApiError) {
      if (err.code === "NIN_ALREADY_REGISTERED" || err.status === 409) {
        return { ok: false, error: "This NIN is already registered to another account." };
      }
      return { ok: false, error: err.message };
    }
    return { ok: false, error: "Verification failed. Please check your details." };
  }
}

export async function addIceContactAction(dto: CreateIceContactDto): Promise<Result> {
  try {
    await addIceContact(dto);
    revalidatePath("/settings");
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function removeIceContactAction(id: string): Promise<Result> {
  try {
    await removeIceContact(id);
    revalidatePath("/settings");
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function upsertVolunteerProfileAction(dto: UpdateVolunteerProfileDto): Promise<Result> {
  try {
    await upsertVolunteerProfile(dto);
    revalidatePath("/settings");
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function updatePrivacyAction(dto: UpdatePrivacyDto): Promise<Result> {
  try {
    await updatePrivacy(dto);
    revalidatePath("/settings");
    return { ok: true };
  } catch (err) { return fail(err); }
}

// Irreversible: soft-deletes + wipes PII, then ends the session.
export async function deleteAccountAction(): Promise<{ ok: false; error: string } | void> {
  try {
    await deleteAccount();
  } catch (err) { return fail(err); }
  await clearSession();
  redirect("/");
}
