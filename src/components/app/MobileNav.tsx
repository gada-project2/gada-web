"use client";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: LucideIcon };

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

/**
 * Mobile-only hamburger that opens a slide-in drawer with the full destination
 * list — the desktop sidebar's contents, reachable on small screens.
 */
export function MobileNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  // Portals need the DOM — only available after mount.
  useEffect(() => { setMounted(true); }, []);

  // Close the drawer whenever the route changes (e.g. after tapping a link).
  useEffect(() => { setOpen(false); }, [pathname]);

  // Lock body scroll, focus the panel, and wire Escape while open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") { setOpen(false); buttonRef.current?.focus(); }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="sm:hidden">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label="Open menu"
        className="grid h-9 w-9 place-items-center rounded-full text-ink outline-none transition-colors hover:bg-hairline/60 focus-visible:ring-2 focus-visible:ring-brand/40"
      >
        <Menu className="h-5 w-5" aria-hidden />
      </button>

      {open && mounted && createPortal(
        <div className="fixed inset-0 z-50">
          {/* Scrim */}
          <button
            type="button"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="absolute inset-0 h-full w-full bg-ink/40"
          />
          {/* Panel */}
          <div
            ref={panelRef}
            id={panelId}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            tabIndex={-1}
            className="absolute inset-y-0 left-0 flex w-[82%] max-w-xs flex-col bg-surface shadow-xl outline-none"
          >
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-hairline px-4">
              <span className="text-base font-semibold text-ink">Menu</span>
              <button
                type="button"
                onClick={() => { setOpen(false); buttonRef.current?.focus(); }}
                aria-label="Close menu"
                className="grid h-9 w-9 place-items-center rounded-full text-muted outline-none transition-colors hover:bg-hairline/60 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
              {items.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-[12px] px-3 py-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand/40",
                      active ? "bg-brand-tint text-brand-ink" : "text-muted hover:bg-hairline/60 hover:text-ink",
                    )}
                  >
                    <item.icon className="h-5 w-5 shrink-0" aria-hidden />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
