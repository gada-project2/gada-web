"use client";
import { useEffect, useRef, useState } from "react";
import type { IScannerControls } from "@zxing/browser";
import { CheckCircle2, XCircle, AlertTriangle, Camera, CameraOff, Pause, Play, SwitchCamera, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Spinner } from "@/components/ui/Spinner";
import { checkInByQr, checkInByPurchaseId, type CheckInResult, type CheckInStatus } from "@/lib/checkin/actions";
import { cn } from "@/lib/utils";

type Phase = "starting" | "scanning" | "paused" | "denied" | "nocamera";
type Tally = { scanned: number; checkedIn: number; duplicates: number };
type RecentItem = { id: number; status: CheckInStatus; label: string };

const DEBOUNCE_MS = 4000;
const RESET_MS = 2500;

const RESULT_STYLES: Record<CheckInStatus, { bg: string; Icon: typeof CheckCircle2; title: string }> = {
  checked_in: { bg: "bg-attending text-white", Icon: CheckCircle2, title: "Checked in" },
  already: { bg: "bg-invited text-invited-ink", Icon: AlertTriangle, title: "Already checked in" },
  invalid: { bg: "bg-coral text-white", Icon: XCircle, title: "Invalid ticket" },
  wrong_event: { bg: "bg-coral text-white", Icon: XCircle, title: "Wrong gadaring" },
  error: { bg: "bg-coral text-white", Icon: XCircle, title: "Couldn't check in" },
};

export function Scanner({ gadaringId }: { gadaringId: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const lastScanRef = useRef<{ token: string; at: number } | null>(null);
  const processingRef = useRef(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idRef = useRef(0);

  const [phase, setPhase] = useState<Phase>("starting");
  const [result, setResult] = useState<CheckInResult | null>(null);
  const [tally, setTally] = useState<Tally>({ scanned: 0, checkedIn: 0, duplicates: 0 });
  const [recent, setRecent] = useState<RecentItem[]>([]);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceIdx, setDeviceIdx] = useState(0);
  const [manualId, setManualId] = useState("");
  const [manualBusy, setManualBusy] = useState(false);

  function stopCamera() {
    controlsRef.current?.stop();
    controlsRef.current = null;
  }

  async function start(deviceId?: string) {
    stopCamera();
    try {
      // Await first so no state is set synchronously when called from the mount effect.
      const { BrowserQRCodeReader } = await import("@zxing/browser");
      setPhase("starting");
      const reader = new BrowserQRCodeReader();
      const video = videoRef.current;
      if (!video) return;

      const onDecode = (res: { getText: () => string } | undefined) => {
        if (res) void handleToken(res.getText());
      };

      controlsRef.current = deviceId
        ? await reader.decodeFromVideoDevice(deviceId, video, onDecode)
        : await reader.decodeFromConstraints({ video: { facingMode: { ideal: "environment" } } }, video, onDecode);

      setPhase("scanning");

      // Enumerate cameras now that permission is granted (enables the switch button).
      if (devices.length === 0) {
        const list = await BrowserQRCodeReader.listVideoInputDevices().catch(() => [] as MediaDeviceInfo[]);
        setDevices(list);
      }
    } catch (err) {
      const name = (err as { name?: string })?.name;
      if (name === "NotAllowedError" || name === "SecurityError") setPhase("denied");
      else setPhase("nocamera");
    }
  }

  async function handleToken(token: string) {
    const now = Date.now();
    const last = lastScanRef.current;
    // Debounce repeats of the same ticket, and don't stack concurrent calls.
    if (processingRef.current) return;
    if (last && last.token === token && now - last.at < DEBOUNCE_MS) return;
    lastScanRef.current = { token, at: now };
    processingRef.current = true;
    const res = await checkInByQr(gadaringId, token);
    processingRef.current = false;
    applyResult(res);
  }

  function applyResult(res: CheckInResult) {
    setResult(res);
    setTally((t) => ({
      scanned: t.scanned + 1,
      checkedIn: t.checkedIn + (res.status === "checked_in" ? 1 : 0),
      duplicates: t.duplicates + (res.status === "already" ? 1 : 0),
    }));
    const label = res.attendee ? `${res.attendee.name} · ${res.attendee.tier}` : res.message;
    setRecent((r) => [{ id: ++idRef.current, status: res.status, label }, ...r].slice(0, 8));
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => setResult(null), RESET_MS);
  }

  async function submitManual() {
    const id = manualId.trim();
    if (!id) return;
    setManualBusy(true);
    const res = await checkInByPurchaseId(gadaringId, id);
    setManualBusy(false);
    applyResult(res);
    if (res.ok) setManualId("");
  }

  function switchCamera() {
    if (devices.length < 2) return;
    const next = (deviceIdx + 1) % devices.length;
    setDeviceIdx(next);
    void start(devices[next].deviceId);
  }

  // Auto-start on mount; clean up on unmount. Deferred so no state is set
  // synchronously inside the effect body.
  useEffect(() => {
    const t = setTimeout(() => { void start(); }, 0);
    return () => {
      clearTimeout(t);
      stopCamera();
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cameraLive = phase === "scanning" || phase === "starting" || phase === "paused";

  return (
    <div className="space-y-5">
      {/* Tally */}
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Scanned" value={tally.scanned} />
        <Stat label="Checked in" value={tally.checkedIn} tone="text-brand-ink" />
        <Stat label="Duplicates" value={tally.duplicates} tone="text-invited-ink" />
      </div>

      {/* Camera / result viewport */}
      <Card className="relative overflow-hidden p-0">
        <div className="relative aspect-square w-full bg-ink sm:aspect-video">
          <video ref={videoRef} className={cn("h-full w-full object-cover", cameraLive ? "opacity-100" : "opacity-0")} muted playsInline />

          {phase === "starting" && (
            <Overlay><Spinner className="h-6 w-6 text-white" /><span>Starting camera…</span></Overlay>
          )}
          {phase === "scanning" && !result && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <div className="h-48 w-48 rounded-2xl border-2 border-white/70" />
              <span className="absolute bottom-3 left-0 right-0 flex items-center justify-center gap-1.5 text-xs font-medium text-white/90">
                <ScanLine className="h-4 w-4" /> Point at a ticket QR
              </span>
            </div>
          )}
          {phase === "paused" && <Overlay><Pause className="h-6 w-6" /><span>Paused</span></Overlay>}
          {phase === "denied" && (
            <Overlay><CameraOff className="h-7 w-7" /><span className="font-medium">Camera access denied</span><span className="max-w-xs text-center text-sm text-white/80">Allow camera in your browser settings, or use manual entry below.</span></Overlay>
          )}
          {phase === "nocamera" && (
            <Overlay><CameraOff className="h-7 w-7" /><span className="font-medium">No camera available</span><span className="max-w-xs text-center text-sm text-white/80">Use manual entry below to check in by purchase ID.</span></Overlay>
          )}

          {/* Big result state (solid colour, no flashing — reduced-motion friendly) */}
          {result && <ResultBanner result={result} />}
        </div>
      </Card>

      {/* Camera controls */}
      <div className="flex flex-wrap gap-2">
        {phase === "scanning" && (
          <Button variant="secondary" size="sm" onClick={() => { stopCamera(); setPhase("paused"); }}>
            <Pause className="h-4 w-4" /> Pause
          </Button>
        )}
        {(phase === "paused" || phase === "denied" || phase === "nocamera") && (
          <Button variant="secondary" size="sm" onClick={() => void start(devices[deviceIdx]?.deviceId)}>
            <Play className="h-4 w-4" /> {phase === "paused" ? "Resume" : "Retry camera"}
          </Button>
        )}
        {devices.length > 1 && (
          <Button variant="secondary" size="sm" onClick={switchCamera}>
            <SwitchCamera className="h-4 w-4" /> Switch camera
          </Button>
        )}
      </div>

      {/* Manual fallback */}
      <Card className="space-y-3 p-4">
        <div className="flex items-center gap-2">
          <Camera className="h-4 w-4 text-muted" aria-hidden />
          <h2 className="text-sm font-semibold text-ink">Manual check-in</h2>
        </div>
        <p className="text-sm text-muted">Enter a ticket&apos;s purchase ID if the QR won&apos;t scan.</p>
        <div className="flex gap-2">
          <input
            value={manualId}
            onChange={(e) => setManualId(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") void submitManual(); }}
            placeholder="pur_…"
            aria-label="Purchase ID"
            className="h-11 w-full rounded-[12px] border border-hairline-strong bg-surface px-3.5 text-sm text-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30"
          />
          <Button onClick={submitManual} disabled={manualBusy || !manualId.trim()}>{manualBusy ? "Checking…" : "Check in"}</Button>
        </div>
      </Card>

      {/* Recent scans */}
      {recent.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-faint">Recent</h2>
          <ul className="space-y-1.5">
            {recent.map((r) => {
              const st = RESULT_STYLES[r.status];
              return (
                <li key={r.id} className="flex items-center gap-2 rounded-[10px] border border-hairline bg-surface px-3 py-2 text-sm">
                  <st.Icon className={cn("h-4 w-4 shrink-0", r.status === "checked_in" ? "text-attending" : r.status === "already" ? "text-invited-ink" : "text-coral")} aria-hidden />
                  <span className="line-clamp-1 text-ink">{r.label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, tone = "text-ink" }: { label: string; value: number; tone?: string }) {
  return (
    <Card className="p-4 text-center">
      <p className={cn("text-2xl font-semibold", tone)}>{value}</p>
      <p className="text-xs text-faint">{label}</p>
    </Card>
  );
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-ink/70 p-4 text-white" role="status">
      {children}
    </div>
  );
}

function ResultBanner({ result }: { result: CheckInResult }) {
  const st = RESULT_STYLES[result.status];
  return (
    <div className={cn("absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center", st.bg)} role="status" aria-live="assertive">
      <st.Icon className="h-16 w-16" aria-hidden />
      <p className="text-xl font-semibold">{st.title}</p>
      {result.attendee && (
        <p className="text-base font-medium">{result.attendee.name} · {result.attendee.tier}</p>
      )}
      {!result.attendee && <p className="text-sm opacity-90">{result.message}</p>}
    </div>
  );
}
