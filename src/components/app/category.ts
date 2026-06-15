import { Music, Presentation, PartyPopper, Users, HeartHandshake, CalendarDays, type LucideIcon } from "lucide-react";
import type { GadaringCategory } from "@/lib/api/types";

type CategoryStyle = { label: string; icon: LucideIcon; bg: string; fg: string };

// Token-only colour families (no hardcoded hex). Distinguished by icon where
// colours repeat.
const STYLES: Record<GadaringCategory, CategoryStyle> = {
  CONCERT: { label: "Concert", icon: Music, bg: "bg-coral-tint", fg: "text-coral-ink" },
  CONFERENCE: { label: "Conference", icon: Presentation, bg: "bg-volunteering-tint", fg: "text-volunteering-ink" },
  PARTY: { label: "Party", icon: PartyPopper, bg: "bg-invited-tint", fg: "text-invited-ink" },
  VOLUNTEERING: { label: "Volunteering", icon: HeartHandshake, bg: "bg-brand-tint", fg: "text-brand-ink" },
  MEETING: { label: "Meeting", icon: Users, bg: "bg-hairline", fg: "text-muted" },
  OTHER: { label: "Event", icon: CalendarDays, bg: "bg-hairline", fg: "text-muted" },
};

export function categoryStyle(category: GadaringCategory): CategoryStyle {
  return STYLES[category] ?? STYLES.OTHER;
}
