import { Music, MapPin, CalendarDays, Plus, Search } from "lucide-react";
import { Pill } from "@/components/ui/Pill";

/** Flat JSX recreation of the discover screen — no image assets. Decorative. */
export function AppPreview() {
  return (
    <div className="flex h-full flex-col" aria-hidden>
      {/* top bar */}
      <div className="flex items-center justify-between px-4 pb-2 pt-7">
        <span className="text-lg font-semibold tracking-tight text-ink">gada</span>
        <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-tint text-xs font-semibold text-brand-ink">A</span>
      </div>

      {/* search */}
      <div className="px-4 pb-3">
        <div className="flex h-9 items-center gap-2 rounded-full border border-hairline-strong bg-surface px-3 text-xs text-faint">
          <Search className="h-3.5 w-3.5" /> Search gadarings
        </div>
      </div>

      {/* event card */}
      <div className="px-4">
        <div className="overflow-hidden rounded-xl border border-hairline bg-surface">
          <div className="relative grid h-20 place-items-center bg-coral-tint">
            <Music className="h-7 w-7 text-coral-ink" />
            <span className="absolute left-2 top-2"><Pill tone="coral">Live now</Pill></span>
            <span className="absolute right-2 top-2"><Pill tone="brand">From ₦5,000</Pill></span>
          </div>
          <div className="space-y-1.5 p-3">
            <p className="text-sm font-semibold text-ink">Lagos Night Market</p>
            <p className="flex items-center gap-1 text-[11px] text-muted"><CalendarDays className="h-3 w-3" /> Sat, 14 Jun</p>
            <p className="flex items-center gap-1 text-[11px] text-muted"><MapPin className="h-3 w-3" /> Victoria Island</p>
          </div>
        </div>
      </div>

      {/* secondary card peeking */}
      <div className="mt-3 px-4">
        <div className="overflow-hidden rounded-xl border border-hairline bg-surface">
          <div className="grid h-14 place-items-center bg-volunteering-tint">
            <CalendarDays className="h-6 w-6 text-volunteering-ink" />
          </div>
        </div>
      </div>

      {/* create button */}
      <div className="mt-auto px-4 pb-6 pt-4">
        <div className="flex h-10 items-center justify-center gap-2 rounded-[12px] bg-brand text-sm font-medium text-white">
          <Plus className="h-4 w-4" /> Create gadaring
        </div>
      </div>
    </div>
  );
}
