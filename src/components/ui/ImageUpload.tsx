"use client";
import { useEffect, useRef, useState } from "react";
import { Camera, ImageIcon, Loader2, Trash2 } from "lucide-react";
import type { StoragePurpose } from "@/lib/api/types";
import { cn } from "@/lib/utils";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

/** Upload via our same-origin proxy (PUT /api/upload). Because this is a
 *  same-origin request, the browser never issues a CORS preflight, so the
 *  upload doesn't depend on the R2 bucket's CORS policy. The server presigns
 *  and streams the bytes to R2; the API token never reaches the browser.
 *  XHR is used so we keep a real upload-progress bar. Resolves to the key. */
function uploadFile(file: File, type: StoragePurpose, onProgress: (pct: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const qs = new URLSearchParams({ type, filename: file.name });
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", `/api/upload?${qs.toString()}`);
    // The proxy presigns with this exact Content-Type before forwarding to R2.
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      let payload: { key?: string; error?: string } = {};
      try { payload = JSON.parse(xhr.responseText || "{}"); } catch {}
      if (xhr.status >= 200 && xhr.status < 300 && payload.key) {
        resolve(payload.key);
      } else {
        reject(new Error(payload.error || `Upload failed (${xhr.status})`));
      }
    };
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.send(file);
  });
}

type Variant = "avatar" | "banner";

export function ImageUpload({
  initialUrl,
  fallback,
  type = "avatar",
  variant,
  alt = "",
  label,
  disabled,
  onUploaded,
  onRemove,
}: {
  /** Presigned download URL for the already-stored image, if any. */
  initialUrl?: string | null;
  /** Shown when there is no image (e.g. the user's initial, or a placeholder). */
  fallback?: React.ReactNode;
  type?: StoragePurpose;
  /** Display shape. Defaults from `type` (banner → wide, otherwise circular avatar). */
  variant?: Variant;
  /** Alt text for the rendered image. */
  alt?: string;
  /** Accessible label for the picker control. */
  label?: string;
  disabled?: boolean;
  /** Called with the stored object key once the PUT to R2 succeeds. */
  onUploaded: (key: string) => void;
  /** When provided, a remove control is shown; called when the user clears the image. */
  onRemove?: () => void;
}) {
  const v: Variant = variant ?? (type === "banner" ? "banner" : "avatar");
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const [preview, setPreview] = useState<string | null>(initialUrl ?? null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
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
      const key = await uploadFile(file, type, setProgress);
      onUploaded(key);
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

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (disabled || uploading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  }

  function onDragOver(e: React.DragEvent) {
    e.preventDefault();
    if (!disabled && !uploading) setDragging(true);
  }

  function pick() {
    inputRef.current?.click();
  }

  function remove() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setPreview(null);
    setError(null);
    onRemove?.();
  }

  const pickLabel = label ?? (preview ? "Change image" : "Upload image");
  const hiddenInput = (
    <input
      ref={inputRef}
      type="file"
      accept={ACCEPTED.join(",")}
      className="hidden"
      onChange={onChange}
    />
  );

  // ── Avatar (circular) ──────────────────────────────────────────────────────
  if (v === "avatar") {
    return (
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={pick}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={() => setDragging(false)}
          disabled={disabled || uploading}
          aria-label={pickLabel}
          className={cn(
            "group relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full",
            "bg-brand-tint text-xl font-semibold text-brand-ink outline-none",
            "focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-60 disabled:pointer-events-none",
            dragging && "ring-2 ring-brand",
          )}
        >
          {preview ? (
            /* eslint-disable-next-line @next/next/no-img-element -- short-lived signed R2 URL, not an optimisable asset */
            <img src={preview} alt={alt} className="h-full w-full object-cover" />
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
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={pick}
              disabled={disabled || uploading}
              className="text-sm font-medium text-brand-ink outline-none hover:underline focus-visible:underline disabled:opacity-60 disabled:pointer-events-none"
            >
              {uploading ? `Uploading… ${progress}%` : preview ? "Change photo" : "Upload photo"}
            </button>
            {onRemove && preview && !uploading && (
              <button
                type="button"
                onClick={remove}
                disabled={disabled}
                className="inline-flex items-center gap-1 text-sm font-medium text-muted outline-none hover:text-coral-ink focus-visible:underline disabled:opacity-60 disabled:pointer-events-none"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden /> Remove
              </button>
            )}
          </div>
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

        {hiddenInput}
      </div>
    );
  }

  // ── Banner (wide) ──────────────────────────────────────────────────────────
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={pick}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={() => setDragging(false)}
        disabled={disabled || uploading}
        aria-label={pickLabel}
        className={cn(
          "group relative flex aspect-16/6 w-full items-center justify-center overflow-hidden rounded-lg",
          "border border-dashed border-hairline-strong bg-page text-center outline-none",
          "focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-60 disabled:pointer-events-none",
          dragging && "border-brand ring-2 ring-brand/40",
        )}
      >
        {preview ? (
          /* eslint-disable-next-line @next/next/no-img-element -- short-lived signed R2 URL, not an optimisable asset */
          <img src={preview} alt={alt} className="h-full w-full object-cover" />
        ) : (
          fallback ?? (
            <span className="flex flex-col items-center gap-1.5 px-4 text-muted">
              <ImageIcon className="h-6 w-6" aria-hidden />
              <span className="text-sm font-medium text-ink">Add a banner image</span>
              <span className="text-xs text-faint">Drag &amp; drop or click · JPG, PNG, WebP, GIF · up to 5 MB</span>
            </span>
          )
        )}
        <span
          className={cn(
            "absolute inset-0 grid place-items-center bg-ink/45 text-white opacity-0 transition-opacity",
            "group-hover:opacity-100 group-focus-visible:opacity-100",
            (uploading || (dragging && !!preview)) && "opacity-100",
          )}
          aria-hidden
        >
          {uploading ? (
            <span className="flex flex-col items-center gap-2">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span className="text-sm font-medium">Uploading… {progress}%</span>
            </span>
          ) : (
            preview && <Camera className="h-6 w-6" />
          )}
        </span>
      </button>

      {uploading && (
        <div className="h-1 w-full overflow-hidden rounded-full bg-hairline" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-brand transition-[width]" style={{ width: `${progress}%` }} />
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        {error ? (
          <p className="text-xs text-coral-ink" role="alert">{error}</p>
        ) : (
          <p className="text-xs text-muted">{preview ? "A wide image looks best (16:6)." : "Optional — you can add this later."}</p>
        )}
        {onRemove && preview && !uploading && (
          <button
            type="button"
            onClick={remove}
            disabled={disabled}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-muted outline-none hover:text-coral-ink focus-visible:underline disabled:opacity-60 disabled:pointer-events-none"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden /> Remove
          </button>
        )}
      </div>

      {hiddenInput}
    </div>
  );
}
