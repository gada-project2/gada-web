import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...rest }, ref) {
    return (
      <input
        ref={ref}
        className={cn(
          "h-11 w-full rounded-[12px] border border-hairline-strong bg-surface px-3.5 text-sm text-ink",
          "placeholder:text-faint outline-none transition-colors",
          "focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30",
          "aria-[invalid=true]:border-coral aria-[invalid=true]:focus-visible:ring-coral/30",
          "disabled:opacity-50 disabled:pointer-events-none",
          className,
        )}
        {...rest}
      />
    );
  },
);

export function FormField({
  label, htmlFor, error, hint, children,
}: {
  label: string; htmlFor: string; error?: string; hint?: string; children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-ink">{label}</label>
      {children}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
      {error && <p className="text-sm text-coral-ink" role="alert">{error}</p>}
    </div>
  );
}

export function FormError({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return (
    <p className="rounded-[12px] bg-coral-tint px-3.5 py-2.5 text-sm text-coral-ink" role="alert">{children}</p>
  );
}
