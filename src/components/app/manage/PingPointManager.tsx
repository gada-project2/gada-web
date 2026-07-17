"use client";
import { useState, useTransition } from "react";
import { Plus, Trash2, MapPin } from "lucide-react";
import type { PingPoint, PingPointType, CreatePingPointDto } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { EmptyState } from "@/components/ui/EmptyState";
import { addPingPointAction, deletePingPointAction } from "@/lib/manage/actions";
import { PingPointMapPickerDynamic } from "@/components/app/manage/PingPointMapPicker.dynamic";

const TYPES: PingPointType[] = ["MAIN", "VENDOR", "VOLUNTEER_DUTY"];
const inputClass = "h-10 w-full rounded-[10px] border border-hairline-strong bg-surface px-3 text-sm text-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30";
// Nigeria-wide fallback (Abuja) when the event has no coordinates yet.
const DEFAULT_CENTER = { lat: 9.0765, lng: 7.3986 };

export function PingPointManager({
  gadaringId,
  pingPoints,
  eventCenter,
}: {
  gadaringId: string;
  pingPoints: PingPoint[];
  eventCenter?: { lat: number; lng: number } | null;
}) {
  const [adding, setAdding] = useState(false);
  const [label, setLabel] = useState("");
  const [type, setType] = useState<PingPointType>("MAIN");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const latNum = Number(lat);
  const lngNum = Number(lng);
  const pinPosition =
    lat !== "" && lng !== "" && Number.isFinite(latNum) && Number.isFinite(lngNum)
      ? { lat: latNum, lng: lngNum }
      : null;

  function add() {
    setError(null);
    const latitude = Number(lat); const longitude = Number(lng);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) { setError("Enter valid coordinates."); return; }
    const dto: CreatePingPointDto = { latitude, longitude, label: label.trim() || undefined, type };
    startTransition(async () => {
      const res = await addPingPointAction(gadaringId, dto);
      if (res.ok) { setAdding(false); setLabel(""); setLat(""); setLng(""); }
      else setError(res.error);
    });
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-ink">Map ping points</h2>
        {!adding && <Button size="sm" variant="secondary" onClick={() => setAdding(true)}><Plus className="h-4 w-4" /> Add point</Button>}
      </div>

      {adding && (
        <Card className="space-y-3 p-4">
          <div className="space-y-1.5">
            <PingPointMapPickerDynamic
              center={eventCenter ?? DEFAULT_CENTER}
              pinPosition={pinPosition}
              onPick={(la, ln) => {
                setLat(la.toFixed(6));
                setLng(ln.toFixed(6));
              }}
            />
            <p className="text-xs text-muted">Tap the map to drop the marker, or enter coordinates below.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input className={inputClass} placeholder="Label (e.g. Main entrance)" value={label} onChange={(e) => setLabel(e.target.value)} aria-label="Ping point label" />
            <select className={inputClass} value={type} onChange={(e) => setType(e.target.value as PingPointType)} aria-label="Ping point type">
              {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <input className={inputClass} inputMode="decimal" placeholder="Latitude" value={lat} onChange={(e) => setLat(e.target.value)} aria-label="Latitude" />
            <input className={inputClass} inputMode="decimal" placeholder="Longitude" value={lng} onChange={(e) => setLng(e.target.value)} aria-label="Longitude" />
          </div>
          {error && <p className="text-xs text-coral-ink" role="alert">{error}</p>}
          <div className="flex gap-2">
            <Button size="sm" onClick={add} disabled={pending}>{pending ? "Adding…" : "Add point"}</Button>
            <Button size="sm" variant="ghost" onClick={() => setAdding(false)} disabled={pending}>Cancel</Button>
          </div>
        </Card>
      )}

      {pingPoints.length === 0 && !adding ? (
        <EmptyState icon={MapPin} title="No ping points" description="Add markers like entrances, stages or vendor booths." />
      ) : (
        <div className="space-y-2">
          {pingPoints.map((p) => <PingRow key={p.id} gadaringId={gadaringId} point={p} />)}
        </div>
      )}
    </section>
  );
}

function PingRow({ gadaringId, point }: { gadaringId: string; point: PingPoint }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <Card className="flex items-center gap-3 p-4">
      <MapPin className="h-5 w-5 shrink-0 text-brand-ink" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-medium text-ink">{point.label || point.type || "Marker"}</p>
        <p className="text-xs text-muted">{point.latitude.toFixed(5)}, {point.longitude.toFixed(5)}</p>
        {error && <p className="mt-1 text-xs text-coral-ink" role="alert">{error}</p>}
      </div>
      {point.type && <Pill tone="neutral">{point.type}</Pill>}
      <button
        onClick={() => { setError(null); startTransition(async () => { const res = await deletePingPointAction(gadaringId, point.id); if (!res.ok) setError(res.error); }); }}
        disabled={pending}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted hover:bg-coral-tint hover:text-coral-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-50"
        aria-label="Delete ping point"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </Card>
  );
}
