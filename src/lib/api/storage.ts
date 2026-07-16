import "server-only";
import { apiFetch } from "@/lib/api/client";
import { getTokens } from "@/lib/auth/session";
import type {
  PresignUploadInput, PresignUploadResult, PresignDownloadResult, DeleteFileResult,
} from "@/lib/api/types";

async function token() {
  return (await getTokens()).accessToken;
}

// The download/delete endpoints take the RAW object key as a URL-encoded path
// param (e.g. "banner/<id>/file.png" → "banner%2F<id>%2Ffile.png"). Production
// expects the raw key, NOT base64 (base64 → 404 "File not found"). encodeURIComponent
// escapes the "/" so the whole key stays a single path segment.
function keyParam(key: string) {
  return encodeURIComponent(key);
}

/**
 * POST /storage/presign/upload — request a signed R2 URL for a single file.
 * The API expects a JSON body { contentType, purpose } (NOT query params) —
 * sending an empty body with application/json is rejected 400. Returns the URL
 * to PUT the file to and the `key` to persist.
 */
export async function presignUpload(input: PresignUploadInput): Promise<PresignUploadResult> {
  return apiFetch<PresignUploadResult>(`/storage/presign/upload`, {
    method: "POST",
    token: await token(),
    body: { contentType: input.mimeType, purpose: input.type },
  });
}

/** GET /storage/presign/download/{key} — short-lived signed URL to read a stored object. */
export async function presignDownload(key: string): Promise<PresignDownloadResult> {
  return apiFetch<PresignDownloadResult>(`/storage/presign/download/${keyParam(key)}`, {
    token: await token(),
  });
}

/** DELETE /storage/{key} — remove a stored object. */
export async function deleteFile(key: string): Promise<DeleteFileResult> {
  return apiFetch<DeleteFileResult>(`/storage/${keyParam(key)}`, {
    method: "DELETE",
    token: await token(),
  });
}

/**
 * Resolve a stored media reference to a renderable URL. Some surfaces hold a
 * private R2 object key (needs a signed download URL); the spec's examples also
 * show already-public CDN URLs. Pass either: absolute URLs are returned as-is,
 * bare keys are presigned. Returns null if the key can't be resolved.
 */
export async function resolveMediaUrl(keyOrUrl: string | null | undefined): Promise<string | null> {
  if (!keyOrUrl) return null;
  if (/^https?:\/\//i.test(keyOrUrl)) return keyOrUrl;
  try {
    return (await presignDownload(keyOrUrl)).downloadUrl;
  } catch (err) {
    // Don't fail the render over an unresolvable image, but make breakage
    // visible in dev instead of silently showing "no image".
    if (process.env.NODE_ENV === "development") {
      console.warn("[resolveMediaUrl] failed to resolve:", keyOrUrl, err);
    }
    return null;
  }
}
