import {
  Mountain, Dumbbell, Gamepad2, BookOpen, Trophy, Palette,
  UtensilsCrossed, HeartHandshake, Briefcase, Layers, type LucideIcon,
} from "lucide-react";
import type { GroupCategory } from "@/lib/api/types";

type CategoryStyle = { label: string; icon: LucideIcon; bg: string; fg: string };

// Token-only colour families (no hardcoded hex), mirrors components/app/category.ts.
const STYLES: Record<GroupCategory, CategoryStyle> = {
  OUTDOORS: { label: "Outdoors", icon: Mountain, bg: "bg-brand-tint", fg: "text-brand-ink" },
  FITNESS: { label: "Fitness", icon: Dumbbell, bg: "bg-invited-tint", fg: "text-invited-ink" },
  GAMES: { label: "Games", icon: Gamepad2, bg: "bg-volunteering-tint", fg: "text-volunteering-ink" },
  BOOKS: { label: "Books", icon: BookOpen, bg: "bg-hairline", fg: "text-muted" },
  SPORTS: { label: "Sports", icon: Trophy, bg: "bg-invited-tint", fg: "text-invited-ink" },
  ARTS: { label: "Arts", icon: Palette, bg: "bg-coral-tint", fg: "text-coral-ink" },
  FOOD: { label: "Food", icon: UtensilsCrossed, bg: "bg-coral-tint", fg: "text-coral-ink" },
  FAITH: { label: "Faith", icon: HeartHandshake, bg: "bg-brand-tint", fg: "text-brand-ink" },
  BUSINESS: { label: "Business", icon: Briefcase, bg: "bg-volunteering-tint", fg: "text-volunteering-ink" },
  OTHER: { label: "Other", icon: Layers, bg: "bg-hairline", fg: "text-muted" },
};

export function groupCategoryStyle(category: GroupCategory): CategoryStyle {
  return STYLES[category] ?? { label: category, icon: Layers, bg: "bg-hairline", fg: "text-muted" };
}
