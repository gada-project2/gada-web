import { requireUser } from "@/lib/auth/session";
import { UserProvider } from "./user-context";
import { AppShell } from "./app-shell";

// requireUser() reads the httpOnly session cookie and redirects to /signin when
// there's no authenticated user. Reading cookies opts this segment into dynamic
// rendering automatically.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <UserProvider user={user}>
      <AppShell>{children}</AppShell>
    </UserProvider>
  );
}
