"use client";
import { createContext, useContext } from "react";
import type { CurrentUser } from "@/lib/api/types";

type UserContextValue = { user: CurrentUser; avatarUrl: string | null };

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({
  user, avatarUrl, children,
}: { user: CurrentUser; avatarUrl: string | null; children: React.ReactNode }) {
  return <UserContext.Provider value={{ user, avatarUrl }}>{children}</UserContext.Provider>;
}

export function useUser(): CurrentUser {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within a UserProvider");
  return ctx.user;
}

/** The current user's avatar as a renderable (signed) URL, or null. */
export function useAvatarUrl(): string | null {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useAvatarUrl must be used within a UserProvider");
  return ctx.avatarUrl;
}
