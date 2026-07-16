"use client";
import { QrCode } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import type { Purchase } from "@/lib/api/types";

// Render the ticket's check-in QR. If the API returns a ready-made QR image
// (URL / data-URI) we show that; otherwise we encode the signed token into a
// scannable QR ourselves. The raw token is never shown by default — only
// encoded into the image — but is available behind a collapsed "Show code".
export function TicketQr({ purchase }: { purchase: Purchase }) {
  const src = purchase.qrCodeUrl || purchase.qrCode;
  const isImage = !!src && (src.startsWith("http") || src.startsWith("data:"));

  if (isImage) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-hairline bg-surface p-6">
        {/* eslint-disable-next-line @next/next/no-img-element -- dynamic signed QR from the API, not a static/optimisable asset */}
        <img src={src} alt="Your ticket QR code" width={220} height={220} className="h-auto w-full max-w-55" />
        <p className="text-sm text-muted">Show this at the gate to check in.</p>
      </div>
    );
  }

  const token = purchase.qrToken || purchase.qrCode;
  if (token) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-hairline bg-surface p-6 text-center">
        <div className="flex justify-center rounded-lg bg-white p-4">
          <QRCodeSVG value={token} size={200} level="M" marginSize={4} aria-label="Your ticket QR code" />
        </div>
        <p className="text-sm text-muted">Show this at the gate to check in.</p>
        <details className="w-full">
          <summary className="cursor-pointer list-none text-xs font-medium text-faint outline-none hover:text-muted focus-visible:ring-2 focus-visible:ring-brand/40 rounded">
            Show code
          </summary>
          <p className="mt-2 break-all rounded-sm bg-page px-3 py-2 font-mono text-xs text-ink">{token}</p>
        </details>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-hairline bg-surface p-6 text-center">
      <QrCode className="h-10 w-10 text-faint" aria-hidden />
      <p className="text-sm text-muted">Your check-in code will appear here once it&apos;s ready.</p>
    </div>
  );
}
