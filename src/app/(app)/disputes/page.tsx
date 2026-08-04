import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Flag } from "lucide-react";
import type { DisputeStatus } from "@/lib/api/types";
import { listMyDisputes } from "@/lib/api/disputes";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { statusMeta, typeLabel } from "@/lib/disputes/status";
import { timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "My disputes" };

const PER_PAGE = 20;
type SP = Record<string, string | string[] | undefined>;
const str = (sp: SP, k: string): string | undefined => {
  const v = sp[k];
  return Array.isArray(v) ? v[0] : v;
};

const FILTERS: { label: string; value?: DisputeStatus }[] = [
  { label: "All" },
  { label: "Open", value: "OPEN" },
  { label: "Under review", value: "UNDER_REVIEW" },
  { label: "Resolved", value: "RESOLVED" },
  { label: "Rejected", value: "REJECTED" },
];
const VALID = new Set<DisputeStatus>(["OPEN", "UNDER_REVIEW", "RESOLVED", "REJECTED"]);

export default async function DisputesPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const rawStatus = str(sp, "status") as DisputeStatus | undefined;
  const status = rawStatus && VALID.has(rawStatus) ? rawStatus : undefined;
  const pageNum = Math.max(1, Number(str(sp, "page")) || 1);

  const { items, total, page, perPage } = await listMyDisputes({ status, page: pageNum, perPage: PER_PAGE });
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  const filterHref = (value?: DisputeStatus) => (value ? `/disputes?status=${value}` : "/disputes");
  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    params.set("page", String(p));
    return `/disputes?${params.toString()}`;
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">My disputes</h1>
          <p className="text-sm text-muted">Issues you&apos;ve reported and their responses.</p>
        </div>
        <ButtonLink href="/disputes/new" size="sm"><Flag className="h-4 w-4" aria-hidden /> Report an issue</ButtonLink>
      </header>

      <nav className="flex flex-wrap gap-2" aria-label="Filter disputes">
        {FILTERS.map((f) => {
          const active = f.value === status;
          return (
            <Link
              key={f.label}
              href={filterHref(f.value)}
              aria-current={active ? "page" : undefined}
              className={
                "rounded-full border px-3.5 py-1.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand/40 " +
                (active ? "border-brand bg-brand text-white" : "border-hairline-strong bg-surface text-ink hover:bg-hairline/50")
              }
            >
              {f.label}
            </Link>
          );
        })}
      </nav>

      {items.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No disputes"
          description="When you report an issue, it'll show up here so you can follow the conversation."
          action={<ButtonLink href="/disputes/new" size="sm">Report an issue</ButtonLink>}
        />
      ) : (
        <>
          <ul className="space-y-3">
            {items.map((d) => {
              const meta = statusMeta(d.status);
              const preview = d.lastMessage?.body ?? d.description;
              return (
                <li key={d.id}>
                  <Link href={`/disputes/${d.id}`} className="block outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded-lg">
                    <Card className="space-y-1.5 p-4 transition-colors hover:border-hairline-strong">
                      <div className="flex items-center justify-between gap-3">
                        <h2 className="min-w-0 truncate font-semibold text-ink">{d.subject}</h2>
                        <Pill tone={meta.tone}>{meta.label}</Pill>
                      </div>
                      <p className="line-clamp-2 text-sm text-muted">{preview}</p>
                      <p className="flex items-center gap-1.5 text-xs text-faint">
                        <span>{typeLabel(d.type)}</span>
                        <span aria-hidden>·</span>
                        <time dateTime={d.updatedAt} suppressHydrationWarning>{timeAgo(d.updatedAt)}</time>
                      </p>
                    </Card>
                  </Link>
                </li>
              );
            })}
          </ul>

          {totalPages > 1 && (
            <nav className="flex items-center justify-between pt-1 text-sm" aria-label="Pagination">
              {page > 1
                ? <Link href={pageHref(page - 1)} className="font-medium text-brand-ink hover:underline">← Previous</Link>
                : <span className="text-faint">← Previous</span>}
              <span className="text-muted">Page {page} of {totalPages}</span>
              {page < totalPages
                ? <Link href={pageHref(page + 1)} className="font-medium text-brand-ink hover:underline">Next →</Link>
                : <span className="text-faint">Next →</span>}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
