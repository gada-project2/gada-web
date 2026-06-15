"use server";
import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api/client";
import {
  createVendorProfile, updateVendorProfile,
  addGalleryImage, deleteGalleryImage,
  addProduct, updateProduct, deleteProduct,
} from "@/lib/api/vendors";
import type { CreateVendorDto, UpdateVendorDto, CreateProductDto, UpdateProductDto } from "@/lib/api/types";

type Result = { ok: true } | { ok: false; error: string; gate?: boolean };

// Normalise errors. 403 on vendor routes means the account lacks the VENDOR
// role (or doesn't own the resource) — surface it honestly, never fake access.
function fail(err: unknown): { ok: false; error: string; gate?: boolean } {
  if (err instanceof ApiError) {
    if (err.status === 403) {
      return { ok: false, gate: true, error: err.message || "Your account isn't enabled as a vendor yet." };
    }
    if (err.status === 409) {
      return { ok: false, error: err.message || "You already have a vendor profile." };
    }
    return { ok: false, error: err.message };
  }
  return { ok: false, error: "Something went wrong. Please try again." };
}

function revalidate() {
  revalidatePath("/vendors/me");
  revalidatePath("/vendors");
}

// ── Register / profile ───────────────────────────────────────────────────────
export async function registerVendorAction(dto: CreateVendorDto): Promise<Result> {
  try {
    await createVendorProfile(dto);
    revalidate();
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function updateVendorAction(dto: UpdateVendorDto): Promise<Result> {
  try {
    await updateVendorProfile(dto);
    revalidate();
    return { ok: true };
  } catch (err) { return fail(err); }
}

// ── Gallery ──────────────────────────────────────────────────────────────────
export async function addGalleryImageAction(imageKey: string): Promise<Result> {
  try {
    await addGalleryImage(imageKey);
    revalidate();
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function deleteGalleryImageAction(galleryId: string): Promise<Result> {
  try {
    await deleteGalleryImage(galleryId);
    revalidate();
    return { ok: true };
  } catch (err) { return fail(err); }
}

// ── Products ─────────────────────────────────────────────────────────────────
export async function addProductAction(dto: CreateProductDto): Promise<Result> {
  try {
    await addProduct(dto);
    revalidate();
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function updateProductAction(productId: string, dto: UpdateProductDto): Promise<Result> {
  try {
    await updateProduct(productId, dto);
    revalidate();
    return { ok: true };
  } catch (err) { return fail(err); }
}

export async function deleteProductAction(productId: string): Promise<Result> {
  try {
    await deleteProduct(productId);
    revalidate();
    return { ok: true };
  } catch (err) { return fail(err); }
}
