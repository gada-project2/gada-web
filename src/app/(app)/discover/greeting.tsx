"use client";
import { useUser } from "../user-context";

export function Greeting() {
  const user = useUser();
  const name = user?.displayName?.trim() || user?.email?.split("@")[0] || "there";
  return (
    <div className="space-y-1">
      <p className="text-sm text-muted">Welcome back, {name} 👋</p>
      <h1 className="text-2xl font-semibold tracking-tight text-ink">Discover gadarings</h1>
    </div>
  );
}
