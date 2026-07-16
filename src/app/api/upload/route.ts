import { NextResponse, type NextRequest } from "next/server";
import { presignUpload } from "@/lib/api/storage";
import { ApiError } from "@/lib/api/client";
import type { StoragePurpose } from "@/lib/api/types";

// Same-origin upload proxy. The browser PUTs the file here (no cross-origin
// request → no CORS preflight), and the server presigns + streams the bytes to
// R2 server-to-server, where CORS doesn't apply. The API token never reaches
// the browser, and we never depend on the R2 bucket's CORS policy.
export const runtime = "nodejs";

const PURPOSES: StoragePurpose[] = ["avatar", "banner", "gallery", "document", "chat"];
const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_BYTES = 5 * 1024 * 1024; // keep in sync with ImageUpload

export async function PUT(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") as StoragePurpose | null;
  const filename = searchParams.get("filename") || "upload";
  const contentType = req.headers.get("content-type") || "";

  if (!type || !PURPOSES.includes(type)) {
    return NextResponse.json({ error: "Invalid upload type." }, { status: 400 });
  }
  if (!ACCEPTED.includes(contentType)) {
    return NextResponse.json({ error: "Please choose a JPG, PNG, WebP, or GIF image." }, { status: 415 });
  }

  const body = await req.arrayBuffer();
  if (body.byteLength === 0) {
    return NextResponse.json({ error: "The file was empty." }, { status: 400 });
  }
  if (body.byteLength > MAX_BYTES) {
    return NextResponse.json({ error: "Image must be 5 MB or smaller." }, { status: 413 });
  }

  // 1) Presign with the cookie session — token stays server-side.
  let target;
  try {
    target = await presignUpload({ type, mimeType: contentType, filename });
  } catch (err) {
    if (err instanceof ApiError) {
      // 401 → not signed in / expired; surface as-is so the client can react.
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Couldn't prepare the upload." }, { status: 502 });
  }

  // 2) Server-to-server PUT to R2. Content-Type must match what was signed.
  let put: Response;
  try {
    put = await fetch(target.uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": contentType },
      body,
    });
  } catch {
    return NextResponse.json({ error: "Couldn't reach storage." }, { status: 502 });
  }

  if (!put.ok) {
    // R2 returns an XML error body (e.g. SignatureDoesNotMatch). Pass a short
    // hint through for debugging without exposing the signed URL.
    const detail = (await put.text().catch(() => "")).slice(0, 300);
    console.error("[upload] R2 PUT failed", { status: put.status, detail });
    return NextResponse.json({ error: `Storage rejected the upload (${put.status}).` }, { status: 502 });
  }

  return NextResponse.json({ key: target.key });
}
