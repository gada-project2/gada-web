import { CalendarDays, Lock } from "lucide-react";
import type { RestrictedGadaringTeaser } from "@/lib/api/types";
import { Pill } from "@/components/ui/Pill";
import { ButtonLink } from "@/components/ui/Button";
import { categoryStyle } from "@/components/app/category";
import { cn, formatEventDate } from "@/lib/utils";

/**
 * Shown instead of the full event detail UI when GET /events/:id comes back as
 * EventsService#membersOnlyTeaser (a MEMBERS_ONLY event, viewer isn't the
 * convener or a member of its group). That response deliberately withholds
 * description/address/tiers/etc. — never try to render those from this shape.
 */
export function RestrictedEventTeaser({ event, bannerUrl }: { event: RestrictedGadaringTeaser; bannerUrl?: string | null }) {
  const style = categoryStyle(event.category);
  const Icon = style.icon;

  return (
    <article className="mx-auto max-w-2xl space-y-6">
      <div className={cn("relative grid h-44 place-items-center overflow-hidden rounded-lg sm:h-56", style.bg)}>
        {bannerUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- matches GadaringCard; signed R2 URLs aren't in next/image remotePatterns
          <img src={bannerUrl} alt={event.name} className="absolute inset-0 h-full w-full object-cover blur-[2px]" />
        ) : (
          <Icon className={cn("h-16 w-16", style.fg)} aria-hidden />
        )}
        <span className="absolute left-4 top-4">
          <Pill tone="neutral">{style.label}</Pill>
        </span>
      </div>

      <header className="space-y-3">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">{event.name}</h1>
        <span className="flex items-center gap-2 text-sm text-muted">
          <CalendarDays className="h-4 w-4 shrink-0" aria-hidden /> {formatEventDate(event.startDate)}
        </span>
      </header>

      <div className="flex flex-col items-center gap-4 rounded-lg border border-hairline bg-surface px-6 py-10 text-center">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-hairline text-muted">
          <Lock className="h-6 w-6" aria-hidden />
        </span>
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-ink">{event.message}</h2>
          <p className="text-sm text-muted">Join the group to see the full details for this event.</p>
        </div>
        {event.group && (
          <ButtonLink href={`/groups/${event.group.id}`}>Join {event.group.name}</ButtonLink>
        )}
      </div>
    </article>
  );
}
