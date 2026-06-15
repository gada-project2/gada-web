import { cn } from "@/lib/utils";
type Tone = "brand" | "coral" | "neutral" | "invited" | "volunteering";
const tones: Record<Tone, string> = {
  brand: "bg-brand-tint text-brand-ink", coral: "bg-coral-tint text-coral-ink", neutral: "bg-hairline text-muted",
  invited: "bg-invited-tint text-invited-ink", volunteering: "bg-volunteering-tint text-volunteering-ink",
};
export function Pill({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: React.ReactNode }) {
  return <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium", tones[tone], className)}>{children}</span>;
}
