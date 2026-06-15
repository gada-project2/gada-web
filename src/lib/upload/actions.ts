"use server";
import { presignUpload, presignDownload, deleteFile } from "@/lib/api/storage";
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

/** Delete a stored object by key. */
export async function deleteUpload(key: string): Promise<boolean> {
  const { deleted } = await deleteFile(key);
  return deleted;
}
