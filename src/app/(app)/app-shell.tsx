"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Compass, Ticket, MessagesSquare, User, CalendarPlus, CalendarCheck, CalendarRange, MapPinned, Users, Users2,
  ShieldAlert, Store, HeartHandshake, Bell, Settings, type LucideIcon,
} from "lucide-react";
import { useUser } from "./user-context";
import { canConvene } from "@/lib/auth/capabilities";
import { ButtonLink } from "@/components/ui/Button";
import { NotificationBell } from "@/components/app/NotificationBell";
import { UserMenu } from "@/components/app/UserMenu";
import { MobileNav } from "@/components/app/MobileNav";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: LucideIcon; convenerOnly?: boolean };

// Full destination list — rendered in the desktop sidebar. Convener-only items
// are filtered out for everyone else.
const SIDE_NAV: NavItem[] = [
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/calendar", label: "Calendar", icon: CalendarRange },
  { href: "/map", label: "Map", icon: MapPinned },
  { href: "/tickets", label: "Tickets", icon: Ticket },
  { href: "/messages", label: "Messages", icon: MessagesSquare },
  { href: "/circles", label: "Circles", icon: Users },
  { href: "/groups", label: "Groups", icon: Users2 },
  { href: "/manage", label: "My gadarings", icon: CalendarCheck, convenerOnly: true },
  { href: "/vendors", label: "Vendors", icon: Store },
  { href: "/safety", label: "Safety", icon: ShieldAlert },
  { href: "/volunteering", label: "Volunteering", icon: HeartHandshake },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/profile", label: "Profile", icon: User },
];

// Mobile bottom bar stays at four essentials (grid-cols-4). The remaining
// destinations are reachable on mobile via the Profile tab's link list.
const BASE_TABS: NavItem[] = [
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/tickets", label: "Tickets", icon: Ticket },
  { href: "/messages", label: "Messages", icon: MessagesSquare },
  { href: "/profile", label: "Profile", icon: User },
];

// Conveners get "My events" in place of the Messages tab on mobile.
const CONVENER_TABS: NavItem[] = [
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/tickets", label: "Tickets", icon: Ticket },
  { href: "/manage", label: "My gadarings", icon: CalendarCheck },
  { href: "/profile", label: "Profile", icon: User },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const user = useUser();
  const pathname = usePathname();
  const convener = canConvene(user);
  const sideNav = SIDE_NAV.filter((item) => !item.convenerOnly || convener);
  const tabs = convener ? CONVENER_TABS : BASE_TABS;

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-hairline bg-surface/80 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-[1120px] items-center justify-between gap-2 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-1">
            {/* Full nav drawer on mobile; the sidebar covers desktop. */}
            <MobileNav items={sideNav} />
            {/* logo.png is a white wordmark; brightness-0 renders it near-black ink on the light header — never recoloured. */}
            <Link href="/discover" aria-label="gada home" className="shrink-0">
              <Image src="/logo.png" alt="gada" width={71} height={40} priority className="h-8 w-auto brightness-0" />
            </Link>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            {canConvene(user) && (
              <ButtonLink href="/create" size="sm" className="mr-0.5">
                <CalendarPlus className="h-4 w-4" /> <span className="hidden sm:inline">Host</span>
              </ButtonLink>
            )}
            <NotificationBell />
            <UserMenu />
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1120px] gap-6 px-5 sm:px-6">
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-52 shrink-0 flex-col gap-1 overflow-y-auto py-5 sm:flex">
          {sideNav.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-[12px] px-3 py-2.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand/40",
                  active ? "bg-brand-tint text-brand-ink" : "text-muted hover:bg-hairline/60 hover:text-ink",
                )}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </aside>

        <main className="min-w-0 flex-1 py-6 pb-24 sm:pb-6">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-hairline bg-surface sm:hidden">
        <div className="mx-auto grid max-w-[1120px] grid-cols-4">
          {tabs.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand/40",
                  active ? "text-brand-ink" : "text-muted",
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
