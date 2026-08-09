import type { Metadata } from "next";
import Link from "next/link";
import { Users2, Plus } from "lucide-react";
import { listGroups } from "@/lib/api/groups";
import { resolveMediaUrl } from "@/lib/api/storage";
import { requireUser } from "@/lib/auth/session";
import { canConvene } from "@/lib/auth/capabilities";
import type { GroupCategory } from "@/lib/api/types";
import { GROUP_CATEGORIES } from "@/lib/api/types";
import { GroupCard } from "@/components/app/GroupCard";
import { GroupsFilters } from "@/components/app/GroupsFilters";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";

// Reads search params → dynamic. Public read (GET /groups has no guard).
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Groups" };

type SP = Record<string, string | string[] | undefined>;
const PER_PAGE = 12;

function str(sp: SP, key: string): string | undefined {
  const v = sp[key];
  return Array.isArray(v) ? v[0] : v;
}
function num(sp: SP, key: string): number | undefined {
  const v = str(sp, key);
  if (v === undefined) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

export default async function GroupsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const category = str(sp, "category");
  const search = str(sp, "search");
  const user = await requireUser();

  const page = await listGroups({
    category: GROUP_CATEGORIES.includes(category as GroupCategory) ? (category as GroupCategory) : undefined,
    search,
    page: num(sp, "page") ?? 1,
    perPage: PER_PAGE,
  });

  const totalPages = Math.max(1, Math.ceil(page.total / page.perPage));
  const currentPage = page.page;

  const photoUrls = new Map(
    await Promise.all(page.items.map(async (g) => [g.id, await resolveMediaUrl(g.photoKey)] as const)),
  );

  function pageHref(p: number): string {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) {
      if (typeof v === "string") next.set(k, v);
    }
    next.set("page", String(p));
    return `/groups?${next.toString()}`;
  }

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Groups</h1>
          <p className="text-sm text-muted">Find communities to join and follow.</p>
        </div>
        {canConvene(user) && (
          <ButtonLink href="/groups/create" size="sm">
            <Plus className="h-4 w-4" /> New group
          </ButtonLink>
        )}
      </header>

      <GroupsFilters />

      {page.items.length === 0 ? (
        <EmptyState
          icon={Users2}
          title="No groups found"
          description={search || category ? "Try a different search, or clear your filters." : "Be the first to start one."}
          action={<ButtonLink href="/groups" variant="secondary" size="sm">Clear filters</ButtonLink>}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {page.items.map((g) => <GroupCard key={g.id} group={g} photoUrl={photoUrls.get(g.id)} />)}
          </div>

          {totalPages > 1 && (
            <nav className="flex items-center justify-between pt-2 text-sm" aria-label="Pagination">
              {currentPage > 1
                ? <Link href={pageHref(currentPage - 1)} className="font-medium text-brand-ink hover:underline">← Previous</Link>
                : <span className="text-faint">← Previous</span>}
              <span className="text-muted">Page {currentPage} of {totalPages}</span>
              {currentPage < totalPages
                ? <Link href={pageHref(currentPage + 1)} className="font-medium text-brand-ink hover:underline">Next →</Link>
                : <span className="text-faint">Next →</span>}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
