import { MarketingNav } from "@/components/marketing/Nav";
import { Footer } from "@/components/marketing/Footer";

// Public marketing chrome — no auth gate, no API calls.
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <MarketingNav />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
