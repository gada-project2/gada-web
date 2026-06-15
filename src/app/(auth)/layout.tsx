import Link from "next/link";
import Image from "next/image";
import { Card } from "@/components/ui/Card";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-[400px] space-y-6">
        <Link href="/" aria-label="gada — home" className="mx-auto block w-fit rounded outline-none focus-visible:ring-2 focus-visible:ring-brand/40">
          {/* logo.png is a white wordmark; brightness-0 renders it near-black on light. */}
          <Image src="/logo.png" alt="gada" width={85} height={48} priority className="h-12 w-auto brightness-0" />
        </Link>
        <Card className="p-6 sm:p-7">{children}</Card>
      </div>
    </div>
  );
}
