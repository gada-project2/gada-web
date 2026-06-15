import "server-only";
import { apiFetch, apiList, ApiError } from "@/lib/api/client";
import { getTokens } from "@/lib/auth/session";
import type {
  Vendor, VendorGalleryImage, VendorProduct, VendorFilters, Paginated,
  CreateVendorDto, UpdateVendorDto, CreateProductDto, UpdateProductDto,
} from "@/lib/api/types";

async function token() {
  return (await getTokens()).accessToken;
}
const enc = encodeURIComponent;

function qs(filters: VendorFilters): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) {
    if (v === undefined || v === null || v === "") continue;
    p.set(k, String(v));
  }
  const s = p.toString();
  return s ? `?${s}` : "";
}

// ── Public marketplace ───────────────────────────────────────────────────────
export async function listVendors(filters: VendorFilters = {}): Promise<Paginated<Vendor>> {
  const { items, meta } = await apiList<Vendor>(`/vendors${qs(filters)}`);
  return {
    items,
    total: meta?.total ?? items.length,
    page: meta?.page ?? filters.page ?? 1,
    perPage: meta?.perPage ?? filters.perPage ?? 20,
  };
}

export async function getVendor(id: string): Promise<Vendor | null> {
  try {
    return await apiFetch<Vendor>(`/vendors/${enc(id)}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

// ── Own vendor profile ───────────────────────────────────────────────────────
/** Returns null when the signed-in user has no vendor profile yet (404). */
export async function getMyVendorProfile(): Promise<Vendor | null> {
  try {
    return await apiFetch<Vendor>(`/vendors/profile`, { token: await token() });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function createVendorProfile(dto: CreateVendorDto): Promise<Vendor> {
  return apiFetch<Vendor>(`/vendors/profile`, { method: "POST", body: dto, token: await token() });
}

export async function updateVendorProfile(dto: UpdateVendorDto): Promise<Vendor> {
  return apiFetch<Vendor>(`/vendors/profile`, { method: "PATCH", body: dto, token: await token() });
}

// ── Gallery ──────────────────────────────────────────────────────────────────
export async function addGalleryImage(imageKey: string): Promise<VendorGalleryImage> {
  return apiFetch<VendorGalleryImage>(`/vendors/profile/gallery`, {
    method: "POST", body: { imageKey }, token: await token(),
  });
}

export async function deleteGalleryImage(galleryId: string): Promise<void> {
  await apiFetch(`/vendors/profile/gallery/${enc(galleryId)}`, { method: "DELETE", token: await token() });
}

// ── Products ─────────────────────────────────────────────────────────────────
export async function addProduct(dto: CreateProductDto): Promise<VendorProduct> {
  return apiFetch<VendorProduct>(`/vendors/profile/products`, { method: "POST", body: dto, token: await token() });
}

export async function updateProduct(productId: string, dto: UpdateProductDto): Promise<VendorProduct> {
  return apiFetch<VendorProduct>(`/vendors/profile/products/${enc(productId)}`, {
    method: "PATCH", body: dto, token: await token(),
  });
}

export async function deleteProduct(productId: string): Promise<void> {
  await apiFetch(`/vendors/profile/products/${enc(productId)}`, { method: "DELETE", token: await token() });
}
