"use client";
import { useEffect, useRef, useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import type { StoragePurpose } from "@/lib/api/types";
import { getUploadTarget } from "@/lib/upload/actions";
import { cn } from "@/lib/utils";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

/** PUT the file straight to R2's signed URL via XHR (for upload progress).
 *  Only Content-Type is sent — no Authorization header ever reaches R2. */
function putToR2(url: string, file: File, onProgress: (pct: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    // Must match the mimeType the URL was signed with, or R2 rejects the signature.
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new Error(`Upload failed (${xhr.status})`));
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.send(file);
  });
}

export function ImageUpload({
  initialUrl,
  fallback,
  type = "avatar",
  disabled,
  onUploaded,
}: {
  /** Presigned download URL for the already-stored image, if any. */
  initialUrl?: string | null;
  /** Shown when there is no image (e.g. the user's initial). */
  fallback?: React.ReactNode;
  type?: StoragePurpose;
  disabled?: boolean;
  /** Called with the stored object key once the PUT to R2 succeeds. */
  onUploaded: (key: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const [preview, setPreview] = useState<string | null>(initialUrl ?? null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
  }, []);

  function setLocalPreview(file: File) {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setPreview(url);
  }

  async function handleFile(file: File) {
    setError(null);
    if (!ACCEPTED.includes(file.type)) {
      setError("Please choose a JPG, PNG, WebP, or GIF image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Image must be 5 MB or smaller.");
      return;
    }
    setLocalPreview(file);
    setUploading(true);
    setProgress(0);
    try {
      const target = await getUploadTarget(file.type, file.name, type);
      await putToR2(target.uploadUrl, file, setProgress);
      onUploaded(target.key);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't upload that image.");
      setPreview(initialUrl ?? null); // revert to last good image
    } finally {
      setUploading(false);
    }
  }

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-picking the same file
    if (file) void handleFile(file);
  }

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled || uploading}
        aria-label="Change photo"
        className={cn(
          "group relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full",
          "bg-brand-tint text-xl font-semibold text-brand-ink outline-none",
          "focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-60 disabled:pointer-events-none",
        )}
      >
        {preview ? (
          /* eslint-disable-next-line @next/next/no-img-element -- short-lived signed R2 URL, not an optimisable asset */
          <img src={preview} alt="" className="h-full w-full object-cover" />
        ) : (
          fallback
        )}
        <span
          className={cn(
            "absolute inset-0 grid place-items-center bg-ink/45 text-white opacity-0 transition-opacity",
            "group-hover:opacity-100 group-focus-visible:opacity-100",
            uploading && "opacity-100",
          )}
          aria-hidden
        >
          {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
        </span>
      </button>

      <div className="min-w-0 space-y-1">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={disabled || uploading}
          className="text-sm font-medium text-brand-ink outline-none hover:underline focus-visible:underline disabled:opacity-60 disabled:pointer-events-none"
        >
          {uploading ? `Uploading… ${progress}%` : preview ? "Change photo" : "Upload photo"}
        </button>
        {uploading ? (
          <div className="h-1 w-40 overflow-hidden rounded-full bg-hairline" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full bg-brand transition-[width]" style={{ width: `${progress}%` }} />
          </div>
        ) : error ? (
          <p className="text-xs text-coral-ink" role="alert">{error}</p>
        ) : (
          <p className="text-xs text-muted">JPG, PNG, WebP or GIF · up to 5 MB.</p>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED.join(",")}
        className="hidden"
        onChange={onChange}
      />
    </div>
  );
}
