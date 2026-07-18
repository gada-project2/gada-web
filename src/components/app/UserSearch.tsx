"use client";
import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { Spinner } from "@/components/ui/Spinner";
import { searchUsersAction, type UserSearchResult } from "@/lib/users/actions";

const DEBOUNCE_MS = 500;

/**
 * Debounced name search + select. Calls GET /users/search (displayName only)
 * via searchUsersAction and shows matches with avatars; clicking one calls
 * onSelect with the picked user. Reusable anywhere a single user must be chosen
 * by name instead of a raw id.
 */
export function UserSearch({
  onSelect,
  excludeIds = [],
  placeholder = "Search by name, or paste their exact email",
  disabled = false,
  autoFocus = false,
}: {
  onSelect: (user: UserSearchResult) => void;
  excludeIds?: string[];
  placeholder?: string;
  disabled?: boolean;
  autoFocus?: boolean;
}) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<UserSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false); // a result set has come back for the current q
  const reqId = useRef(0);

  useEffect(() => {
    const query = q.trim();
    if (query.length < 2) {
      setResults([]);
      setLoading(false);
      setSearched(false);
      return;
    }
    setLoading(true);
    setSearched(false);
    const id = ++reqId.current;
    const timer = setTimeout(async () => {
      const res = await searchUsersAction(query);
      if (id !== reqId.current) return; // a newer keystroke superseded this one
      setResults(res);
      setLoading(false);
      setSearched(true);
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [q]);

  const matches = results.filter((u) => !excludeIds.includes(u.id));
  const noMatches = searched && !loading && q.trim().length >= 2 && matches.length === 0;

  function pick(user: UserSearchResult) {
    setQ("");
    setResults([]);
    setSearched(false);
    onSelect(user);
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" aria-hidden />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          disabled={disabled}
          autoFocus={autoFocus}
          placeholder={placeholder}
          aria-label="Search people by name"
          className="h-10 w-full rounded-[10px] border border-hairline-strong bg-surface pl-9 pr-9 text-sm text-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30 disabled:opacity-50"
        />
        {loading && <Spinner className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2" />}
      </div>

      {(matches.length > 0 || noMatches) && (
        <div className="overflow-hidden rounded-[10px] border border-hairline">
          {matches.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => pick(u)}
              disabled={disabled}
              className="flex w-full items-center gap-3 px-3 py-2 text-left outline-none transition-colors hover:bg-hairline/60 focus-visible:bg-hairline/60 disabled:opacity-50"
            >
              {u.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- signed R2 URL, not an optimisable asset
                <img src={u.avatarUrl} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />
              ) : (
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-hairline text-xs font-semibold text-muted">
                  {u.displayName.charAt(0).toUpperCase()}
                </span>
              )}
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{u.displayName}</span>
            </button>
          ))}
          {noMatches && <p className="px-3 py-2.5 text-sm text-muted">No matches</p>}
        </div>
      )}
    </div>
  );
}
