"use client";
import { useState, useTransition } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";
import { GROUP_CATEGORIES } from "@/lib/api/types";
import { groupCategoryStyle } from "./groupCategory";
import { cn } from "@/lib/utils";

// Search + category-chip row for the Groups directory. Unlike Discover's
// gadarings (no backend text-search param), GroupFilterDto has a real `search`
// param (GroupsService#list: `where.name = { contains: filter.search }`), so
// both filters push URL params and re-fetch server-side — no client re-filtering.
export function GroupsFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState(params.get("search") ?? "");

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

  return (
    <div className="space-y-3">
      <form
        onSubmit={(e) => { e.preventDefault(); apply({ search: query.trim() || null }); }}
        className="relative"
        role="search"
      >
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" aria-hidden />
        <Input
          aria-label="Search groups"
          placeholder="Search groups"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-9"
        />
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <Chip active={activeCategory === ""} onClick={() => apply({ category: null })}>All</Chip>
        {GROUP_CATEGORIES.map((c) => (
          <Chip key={c} active={activeCategory === c} onClick={() => apply({ category: activeCategory === c ? null : c })}>
            {groupCategoryStyle(c).label}
          </Chip>
        ))}
        {isPending && <Spinner className="ml-1 h-4 w-4" />}
      </div>
    </div>
  );
}

function Chip({
  active, onClick, children,
}: {
  active?: boolean; onClick: () => void; children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand/40",
        active
          ? "border-brand bg-brand-tint text-brand-ink"
          : "border-hairline-strong bg-surface text-muted hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}
