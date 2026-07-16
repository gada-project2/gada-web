import { Music, Presentation, PartyPopper, Users, HeartHandshake, CalendarDays, type LucideIcon } from "lucide-react";
import type { GadaringCategory } from "@/lib/api/types";

type CategoryStyle = { label: string; icon: LucideIcon; bg: string; fg: string };

// Token-only colour families (no hardcoded hex). Distinguished by icon where
// colours repeat.
// Keyed by string so unknown/open production categories don't break the type.
const STYLES: Record<string, CategoryStyle> = {
  CONCERT: { label: "Concert", icon: Music, bg: "bg-coral-tint", fg: "text-coral-ink" },
  MUSIC: { label: "Music", icon: Music, bg: "bg-coral-tint", fg: "text-coral-ink" },
  CONFERENCE: { label: "Conference", icon: Presentation, bg: "bg-volunteering-tint", fg: "text-volunteering-ink" },
  TECH: { label: "Tech", icon: Presentation, bg: "bg-volunteering-tint", fg: "text-volunteering-ink" },
  BUSINESS: { label: "Business", icon: Presentation, bg: "bg-volunteering-tint", fg: "text-volunteering-ink" },
  EDUCATION: { label: "Education", icon: Presentation, bg: "bg-volunteering-tint", fg: "text-volunteering-ink" },
  PARTY: { label: "Party", icon: PartyPopper, bg: "bg-invited-tint", fg: "text-invited-ink" },
  COMMUNITY: { label: "Community", icon: Users, bg: "bg-brand-tint", fg: "text-brand-ink" },
  FAITH: { label: "Faith", icon: HeartHandshake, bg: "bg-brand-tint", fg: "text-brand-ink" },
  VOLUNTEERING: { label: "Volunteering", icon: HeartHandshake, bg: "bg-brand-tint", fg: "text-brand-ink" },
  SPORT: { label: "Sport", icon: Users, bg: "bg-invited-tint", fg: "text-invited-ink" },
  ARTS: { label: "Arts", icon: PartyPopper, bg: "bg-invited-tint", fg: "text-invited-ink" },
  FOOD: { label: "Food", icon: PartyPopper, bg: "bg-invited-tint", fg: "text-invited-ink" },
  MEETING: { label: "Meeting", icon: Users, bg: "bg-hairline", fg: "text-muted" },
  OTHER: { label: "Event", icon: CalendarDays, bg: "bg-hairline", fg: "text-muted" },
};

// Fall back to a neutral/grey pill that shows the raw category text for any
// value not in the map above (unknown production categories).
export function categoryStyle(category: GadaringCategory): CategoryStyle {
  return STYLES[category] ?? { label: category, icon: CalendarDays, bg: "bg-hairline", fg: "text-muted" };
}
