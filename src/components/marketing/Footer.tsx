import Link from "next/link";
import Image from "next/image";
import { Camera, X, Globe } from "lucide-react";
import { Container } from "@/components/ui/Container";

// TODO: replace placeholder contact details, social URLs and store links before launch.
// NOTE: lucide-react 1.x dropped brand glyphs, so these are generic stand-in icons;
// the platform name lives in aria-label. Swap for real brand marks at launch.
const SOCIALS = [
  { label: "Instagram", href: "#", icon: Camera },
  { label: "Twitter / X", href: "#", icon: X },
  { label: "LinkedIn", href: "#", icon: Globe },
];

const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  { title: "Product", links: [
    { label: "Discover", href: "/services" },
    { label: "Host", href: "/services" },
    { label: "Volunteer", href: "/services" },
  ] },
  { title: "Company", links: [
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ] },
  { title: "Support", links: [
    { label: "FAQ", href: "/faq" },
  ] },
  { title: "Legal", links: [
    { label: "Privacy", href: "#" }, // TODO: privacy policy page
    { label: "Terms", href: "#" },   // TODO: terms page
  ] },
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-hairline bg-surface">
      <Container className="py-14">
        <div className="grid gap-10 md:grid-cols-[1.5fr_2fr]">
          <div className="space-y-3">
            {/* logo.png is a white wordmark; brightness-0 renders it near-black on light. */}
            <Image src="/logo.png" alt="gada" width={78} height={44} className="h-11 w-auto brightness-0" />
            <p className="max-w-xs text-sm text-muted">
              The easiest way to discover, attend and host gatherings in Nigeria — safely.
            </p>
            <p className="text-sm italic text-muted">let&apos;s gather</p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-faint">{col.title}</h3>
                <ul className="mt-3 space-y-2">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link href={l.href} className="text-sm text-muted outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40 rounded">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-6 border-t border-hairline pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            {SOCIALS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                aria-label={s.label}
                className="grid h-9 w-9 place-items-center rounded-full text-muted outline-none transition-colors hover:bg-hairline/60 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40"
              >
                <s.icon className="h-5 w-5" aria-hidden />
              </a>
            ))}
          </div>

          {/* TODO: replace with real App Store / Play Store badges + links when apps ship. */}
          <div className="flex gap-3" aria-label="Mobile apps coming soon">
            <span className="rounded-[10px] border border-hairline-strong px-4 py-2 text-xs font-medium text-faint">App Store · soon</span>
            <span className="rounded-[10px] border border-hairline-strong px-4 py-2 text-xs font-medium text-faint">Google Play · soon</span>
          </div>
        </div>

        <p className="mt-8 text-xs text-faint">© {year} gada. All rights reserved.</p>
      </Container>
    </footer>
  );
}
