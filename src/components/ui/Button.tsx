import Link from "next/link";
import { cn } from "@/lib/utils";
type Variant = "primary" | "secondary" | "ghost"; type Size = "sm" | "md";
const variants: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-ink",
  secondary: "bg-surface text-ink border border-hairline-strong hover:bg-hairline/50",
  ghost: "bg-transparent text-ink hover:bg-hairline/60",
};
const sizes: Record<Size, string> = { sm: "h-9 px-3.5 text-sm", md: "h-11 px-5 text-sm" };
const base = "inline-flex items-center justify-center gap-2 rounded-[11px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-50 disabled:pointer-events-none";
export function Button({ variant = "primary", size = "md", className, children, ...rest }:
  { variant?: Variant; size?: Size; className?: string; children: React.ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={cn(base, variants[variant], sizes[size], className)} {...rest}>{children}</button>;
}
export function ButtonLink({ href, variant = "primary", size = "md", className, children }:
  { href: string; variant?: Variant; size?: Size; className?: string; children: React.ReactNode }) {
  return <Link href={href} className={cn(base, variants[variant], sizes[size], className)}>{children}</Link>;
}
