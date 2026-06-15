import { QrCode } from "lucide-react";
import type { Purchase } from "@/lib/api/types";

// Render whatever QR the API returns — we never generate our own.
// Prefer an image URL / data-URI; fall back to showing the signed token text.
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
        <QrCode className="h-10 w-10 text-muted" aria-hidden />
        <p className="break-all rounded-[8px] bg-page px-3 py-2 font-mono text-xs text-ink">{token}</p>
        <p className="text-sm text-muted">Show this at the gate to check in.</p>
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
