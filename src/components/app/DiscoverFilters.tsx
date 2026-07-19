"use client";
import { useState, useTransition } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search, MapPin, HeartHandshake, X } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";
import { GADARING_CATEGORIES } from "@/lib/api/types";
import { categoryStyle } from "./category";
import { cn } from "@/lib/utils";

const DATE_PRESETS = [
  { key: "", label: "Anytime" },
  { key: "today", label: "Today" },
  { key: "week", label: "This week" },
] as const;

export function DiscoverFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [geoBusy, setGeoBusy] = useState(false);

  // Apply a set of param changes; null removes a key. Any change resets paging.
  function apply(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    next.delete("page");
    startTransition(() => router.push(`${pathname}?${next.toString()}`));
  }

  const activeCategory = params.get("category") ?? "";
  const activeTicketKind = params.get("ticketKind") ?? "";
  const volunteerOn = params.get("volunteerEnabled") === "true";
  const nearMeOn = params.has("lat") && params.has("lng");
  const activeDate = params.get("date") ?? "";

  function selectDate(key: string) {
    if (key === "today") {
      const start = new Date(); start.setHours(0, 0, 0, 0);
      const end = new Date(); end.setHours(23, 59, 59, 999);
      apply({ date: "today", dateFrom: start.toISOString(), dateTo: end.toISOString() });
    } else if (key === "week") {
      const start = new Date();
      const end = new Date(); end.setDate(end.getDate() + 7);
      apply({ date: "week", dateFrom: start.toISOString(), dateTo: end.toISOString() });
    } else {
      apply({ date: null, dateFrom: null, dateTo: null });
    }
  }

  function toggleNearMe() {
    if (nearMeOn) { apply({ lat: null, lng: null, radius: null }); return; }
    if (!("geolocation" in navigator)) return;
    setGeoBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoBusy(false);
        apply({ lat: String(pos.coords.latitude), lng: String(pos.coords.longitude), radius: "25" });
      },
      () => setGeoBusy(false),
      { timeout: 10_000 },
    );
  }

  return (
    <div className="space-y-3">
      <form
        onSubmit={(e) => { e.preventDefault(); apply({ q: query.trim() || null }); }}
        className="relative"
        role="search"
      >
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" aria-hidden />
        <Input
          aria-label="Search gadarings"
          placeholder="Search gadarings"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-9"
        />
      </form>

      <div className="flex flex-wrap gap-2">
        <Chip active={activeCategory === ""} onClick={() => apply({ category: null })}>All</Chip>
        {GADARING_CATEGORIES.map((c) => (
          <Chip key={c} active={activeCategory === c} onClick={() => apply({ category: activeCategory === c ? null : c })}>
            {categoryStyle(c).label}
          </Chip>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Chip active={activeTicketKind === "FREE"} onClick={() => apply({ ticketKind: activeTicketKind === "FREE" ? null : "FREE" })}>Free</Chip>
        <Chip active={activeTicketKind === "PAID"} onClick={() => apply({ ticketKind: activeTicketKind === "PAID" ? null : "PAID" })}>Paid</Chip>
        <Chip active={volunteerOn} onClick={() => apply({ volunteerEnabled: volunteerOn ? null : "true" })}>
          <HeartHandshake className="h-3.5 w-3.5" aria-hidden /> Volunteers needed
        </Chip>
        <Chip active={nearMeOn} onClick={toggleNearMe} disabled={geoBusy}>
          {geoBusy ? <Spinner className="h-3.5 w-3.5" /> : nearMeOn ? <X className="h-3.5 w-3.5" aria-hidden /> : <MapPin className="h-3.5 w-3.5" aria-hidden />}
          Near me
        </Chip>

        <span className="mx-1 h-5 w-px bg-hairline-strong" aria-hidden />
        {DATE_PRESETS.map((d) => (
          <Chip key={d.key} active={activeDate === d.key} onClick={() => selectDate(d.key)}>{d.label}</Chip>
        ))}

        {isPending && <Spinner className="ml-1 h-4 w-4" />}
      </div>
    </div>
  );
}

function Chip({
  active, onClick, disabled, children,
}: {
  active?: boolean; onClick: () => void; disabled?: boolean; children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-50",
        active
          ? "border-brand bg-brand-tint text-brand-ink"
          : "border-hairline-strong bg-surface text-muted hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}
