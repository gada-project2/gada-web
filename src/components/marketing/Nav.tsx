"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export function MarketingNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile menu on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  function isActive(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-surface/80 backdrop-blur">
      <Container>
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" aria-label="gada — home" className="rounded outline-none focus-visible:ring-2 focus-visible:ring-brand/40">
            {/* logo.png is a white wordmark; brightness-0 renders it near-black on light. */}
            <Image src="/logo.png" alt="gada" width={71} height={40} priority className="h-10 w-auto brightness-0" />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={cn(
                  "rounded-[10px] px-3 py-2 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand/40",
                  isActive(l.href) ? "text-ink" : "text-muted hover:text-ink",
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link href="/signin" className="text-sm font-medium text-muted outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40 rounded">
              Sign in
            </Link>
            <ButtonLink href="/signup" size="sm">Get started</ButtonLink>
          </div>

          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-[10px] text-ink outline-none transition-colors hover:bg-hairline/60 focus-visible:ring-2 focus-visible:ring-brand/40 md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </Container>

      {open && (
        <div id="mobile-menu" className="border-t border-hairline bg-surface md:hidden">
          <Container className="py-3">
            <nav aria-label="Mobile" className="flex flex-col">
              {LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  onClick={close}
                  className={cn(
                    "rounded-[10px] px-3 py-2.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
                    isActive(l.href) ? "bg-brand-tint text-brand-ink" : "text-muted hover:text-ink",
                  )}
                >
                  {l.label}
                </Link>
              ))}
              {/* Clicks on the CTA links bubble up here and close the menu. */}
              <div className="mt-3 flex flex-col gap-2 border-t border-hairline pt-3" onClick={close}>
                <ButtonLink href="/signin" variant="secondary">Sign in</ButtonLink>
                <ButtonLink href="/signup">Get started</ButtonLink>
              </div>
            </nav>
          </Container>
        </div>
      )}
    </header>
  );
}
