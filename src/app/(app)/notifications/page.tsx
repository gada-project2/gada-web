import type { Metadata } from "next";
import Link from "next/link";
import { BellOff } from "lucide-react";
import { listNotifications } from "@/lib/api/notifications";
import { EmptyState } from "@/components/ui/EmptyState";
import { NotificationList } from "@/components/app/NotificationList";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Notifications" };

type SP = Record<string, string | string[] | undefined>;
const PER_PAGE = 20;

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.page) ? sp.page[0] : sp.page;
  const page = Math.max(1, Number(raw) || 1);

  const { items, total, perPage } = await listNotifications({ page, perPage: PER_PAGE });
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Notifications</h1>
        <p className="text-sm text-muted">Your activity, tickets and alerts.</p>
      </header>

      {items.length === 0 ? (
        <EmptyState icon={BellOff} title="You're all caught up" description="New notifications will show up here." />
      ) : (
        <>
          <NotificationList initial={items} />

          {totalPages > 1 && (
            <nav className="flex items-center justify-between pt-2 text-sm" aria-label="Pagination">
              {page > 1
                ? <Link href={`/notifications?page=${page - 1}`} className="font-medium text-brand-ink hover:underline">← Newer</Link>
                : <span className="text-faint">← Newer</span>}
              <span className="text-muted">Page {page} of {totalPages}</span>
              {page < totalPages
                ? <Link href={`/notifications?page=${page + 1}`} className="font-medium text-brand-ink hover:underline">Older →</Link>
                : <span className="text-faint">Older →</span>}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
