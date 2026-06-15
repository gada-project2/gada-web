import { cn } from "@/lib/utils";

/** A flat phone bezel that crops its children into a phone-shaped screen. */
export function PhoneFrame({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn("relative mx-auto w-[280px] rounded-[2.5rem] border border-hairline-strong bg-ink p-2.5 shadow-xl", className)}
      aria-hidden
    >
      <div className="absolute left-1/2 top-2.5 z-10 h-5 w-28 -translate-x-1/2 rounded-b-2xl bg-ink" />
      <div className="relative aspect-[9/19] overflow-hidden rounded-[2rem] bg-page">
        {children}
      </div>
    </div>
  );
}
