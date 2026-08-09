import Link from "next/link";
import { Users } from "lucide-react";
import type { GroupSummary } from "@/lib/api/types";
import { Pill } from "@/components/ui/Pill";
import { groupCategoryStyle } from "./groupCategory";
import { cn } from "@/lib/utils";

// Compact grid card for the Groups directory — mirrors GadaringCard's visual
// style (image area + category pill + body rows) adapted for groups.
export function GroupCard({ group, photoUrl }: { group: GroupSummary; photoUrl?: string | null }) {
  const style = groupCategoryStyle(group.category);
  const Icon = style.icon;

  return (
    <Link
      href={`/groups/${group.id}`}
      className="group block overflow-hidden rounded-lg border border-hairline bg-surface outline-none transition-colors hover:border-hairline-strong focus-visible:ring-2 focus-visible:ring-brand/40"
    >
      <div className={cn("relative grid h-32 place-items-center overflow-hidden", style.bg)}>
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- matches GadaringCard; signed R2 URLs aren't in next/image remotePatterns
          <img src={photoUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <Icon className={cn("h-10 w-10", style.fg)} aria-hidden />
        )}
        <span className="absolute left-3 top-3">
          <Pill tone="neutral">{style.label}</Pill>
        </span>
      </div>

      <div className="space-y-2 p-4">
        <h3 className="line-clamp-1 font-semibold text-ink">{group.name}</h3>
        <div className="flex items-center gap-1.5 text-sm text-muted">
          <Users className="h-4 w-4 shrink-0" aria-hidden />
          <span>{group.memberCount.toLocaleString()} members</span>
        </div>
      </div>
    </Link>
  );
}
