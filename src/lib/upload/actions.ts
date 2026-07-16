"use server";
import { presignUpload, presignDownload, deleteFile } from "@/lib/api/storage";
import { ApiError } from "@/lib/api/client";
import type { StoragePurpose, PresignUploadResult } from "@/lib/api/types";

/**
 * Hand a Client Component a signed R2 target so it can PUT a file straight to
 * storage. Only the metadata the API needs to sign the URL crosses the wire —
 * never the file itself (that goes browser → R2).
 */
export async function getUploadTarget(
  contentType: string,
  filename: string,
  type: StoragePurpose = "avatar",
): Promise<PresignUploadResult> {
  return presignUpload({ type, mimeType: contentType, filename });
}

/** Resolve a stored object key to a short-lived signed URL for rendering. */
export async function getDownloadUrl(key: string): Promise<string> {
  const { downloadUrl } = await presignDownload(key);
  return downloadUrl;
}

/**
 * Delete a stored object by key. Best-effort cleanup: a 404 means the object is
 * already gone / never existed (e.g. replacing a stale placeholder banner key),
 * which must not fail the parent action — swallow it. Genuine errors (401/403/500)
 * still propagate.
 */
export async function deleteUpload(key: string): Promise<boolean> {
  try {
    const { deleted } = await deleteFile(key);
    return deleted;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      console.warn("[deleteUpload] key already gone, ignoring:", key);
      return false;
    }
    throw err;
  }
}
