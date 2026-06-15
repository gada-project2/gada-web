import "server-only";
import { apiFetch } from "@/lib/api/client";
import { getTokens } from "@/lib/auth/session";
import type {
  PresignUploadInput, PresignUploadResult, PresignDownloadResult, DeleteFileResult,
} from "@/lib/api/types";

async function token() {
  return (await getTokens()).accessToken;
}

// The download/delete endpoints take the object key as a base64 path param
// (the spec's example value decodes to a plain key like "avatar/user123/abc.jpg").
// encodeURIComponent keeps base64's "/" "+" "=" safe inside the path segment; the
// API decodes it back before base64-decoding.
function keyParam(key: string) {
  return encodeURIComponent(Buffer.from(key).toString("base64"));
}

/**
 * POST /storage/presign/upload — request a signed R2 URL for a single file.
 * Params go on the query string (type, mimeType, filename). Returns the URL to
 * PUT the file to and the `key` to persist. The browser does the PUT directly;
 * this URL must not be proxied through our server.
 */
export async function presignUpload(input: PresignUploadInput): Promise<PresignUploadResult> {
  const qs = new URLSearchParams({
    type: input.type,
    mimeType: input.mimeType,
    filename: input.filename,
  });
  return apiFetch<PresignUploadResult>(`/storage/presign/upload?${qs.toString()}`, {
    method: "POST",
    token: await token(),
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
  } catch {
    return null;
  }
}
