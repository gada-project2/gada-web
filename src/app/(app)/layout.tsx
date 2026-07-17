import { requireUser } from "@/lib/auth/session";
import { resolveMediaUrl } from "@/lib/api/storage";
import { UserProvider } from "./user-context";
import { AppShell } from "./app-shell";

// requireUser() reads the httpOnly session cookie and redirects to /signin when
// there's no authenticated user. Reading cookies opts this segment into dynamic
// rendering automatically.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  // The avatar is a private R2 key; resolve it to a signed URL here (server) so
  // client components like UserMenu can render it — they can't call server-only
  // storage helpers themselves.
  const avatarUrl = await resolveMediaUrl(user.photoKey);
  return (
    <UserProvider user={user} avatarUrl={avatarUrl}>
      <AppShell>{children}</AppShell>
    </UserProvider>
  );
}
