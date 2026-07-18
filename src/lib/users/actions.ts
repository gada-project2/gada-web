"use server";
import { searchUsers } from "@/lib/api/users";
import { resolveMediaUrl } from "@/lib/api/storage";

export type UserSearchResult = { id: string; displayName: string; avatarUrl: string | null };

/**
 * Client-callable user search. Resolves each hit's photoKey to a signed URL
 * here (server-only work) so a combobox can show avatars. Returns [] on failure
 * — a search box should degrade to "no matches", never throw.
 */
export async function searchUsersAction(q: string): Promise<UserSearchResult[]> {
  try {
    const users = await searchUsers(q, { perPage: 10 });
    return await Promise.all(
      users.map(async (u) => ({
        id: u.id,
        displayName: u.displayName?.trim() || "User",
        avatarUrl: await resolveMediaUrl(u.photoKey),
      })),
    );
  } catch {
    return [];
  }
}
