"use client";
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { User, Settings, LogOut } from "lucide-react";
import { useUser, useAvatarUrl } from "@/app/(app)/user-context";
import { logout } from "@/lib/auth/actions";
import { cn } from "@/lib/utils";

/**
 * Header avatar that opens an accessible menu (Profile / Settings / Log out).
 * Log out submits the existing `logout` server action — no new logout path.
 */
export function UserMenu() {
  const user = useUser();
  const avatarUrl = useAvatarUrl();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const name = user.displayName?.trim() || user.email || "?";
  const initial = name.charAt(0).toUpperCase();
  // The (app) layout resolves the private R2 key to a signed URL server-side and
  // passes it via context. Falls back to initials when there's no photo (or the
  // resolve failed).
  const photo = avatarUrl ?? null;

  // Move focus into the menu when it opens.
  useEffect(() => {
    if (!open) return;
    const first = menuRef.current?.querySelector<HTMLElement>("[role='menuitem']");
    first?.focus();
  }, [open]);

  // Close on outside click and on Escape (returning focus to the trigger).
  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") { setOpen(false); buttonRef.current?.focus(); }
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Roving focus between menu items with the arrow keys.
  function onMenuKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>("[role='menuitem']") ?? []);
    if (items.length === 0) return;
    const current = items.indexOf(document.activeElement as HTMLElement);
    let next = current;
    if (e.key === "ArrowDown") next = (current + 1) % items.length;
    else if (e.key === "ArrowUp") next = (current - 1 + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    items[next]?.focus();
  }

  const itemClass =
    "flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm text-ink outline-none transition-colors hover:bg-hairline/60 focus:bg-hairline/60 focus-visible:bg-hairline/60";

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label="Account menu"
        className="grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-brand-tint text-sm font-semibold text-brand-ink outline-none transition-colors hover:bg-brand-tint/70 focus-visible:ring-2 focus-visible:ring-brand/40"
      >
        {photo ? (
          /* eslint-disable-next-line @next/next/no-img-element -- avatar URL, not an optimisable asset */
          <img src={photo} alt="" className="h-full w-full object-cover" />
        ) : (
          initial
        )}
      </button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Account"
          onKeyDown={onMenuKeyDown}
          className="absolute right-0 z-30 mt-2 w-56 overflow-hidden rounded-[12px] border border-hairline-strong bg-surface py-1 shadow-lg"
        >
          <div className="border-b border-hairline px-3 py-2">
            <p className="truncate text-sm font-semibold text-ink">{user.displayName?.trim() || "Your account"}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>

          <Link href="/profile" role="menuitem" tabIndex={-1} className={itemClass} onClick={() => setOpen(false)}>
            <User className="h-4 w-4 text-muted" aria-hidden /> Profile
          </Link>
          <Link href="/settings" role="menuitem" tabIndex={-1} className={itemClass} onClick={() => setOpen(false)}>
            <Settings className="h-4 w-4 text-muted" aria-hidden /> Settings
          </Link>

          <div className="my-1 border-t border-hairline" />

          <form action={logout}>
            <button type="submit" role="menuitem" tabIndex={-1} className={cn(itemClass, "text-coral-ink")}>
              <LogOut className="h-4 w-4" aria-hidden /> Log out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
