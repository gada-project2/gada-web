"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Store } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, FormField, FormError } from "@/components/ui/Input";
import { registerVendorAction } from "@/lib/vendors/actions";

export function VendorRegisterForm({
  defaultOwnerName, defaultEmail,
}: { defaultOwnerName: string; defaultEmail: string }) {
  const router = useRouter();
  const [storeName, setStoreName] = useState("");
  const [ownerName, setOwnerName] = useState(defaultOwnerName);
  const [email, setEmail] = useState(defaultEmail);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [boothAddress, setBoothAddress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit() {
    setError(null);
    if (!storeName.trim() || !ownerName.trim() || !email.trim()) {
      setError("Store name, owner name and email are required.");
      return;
    }
    startTransition(async () => {
      const res = await registerVendorAction({
        storeName: storeName.trim(),
        ownerName: ownerName.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim() || undefined,
        boothAddress: boothAddress.trim() || undefined,
      });
      if (res.ok) router.refresh();
      else setError(res.error);
    });
  }

  return (
    <Card className="space-y-4 p-5">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-brand-tint text-brand-ink">
          <Store className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-semibold text-ink">Register as a vendor</h2>
          <p className="text-sm text-muted">Set up your store to appear in the marketplace.</p>
        </div>
      </div>

      <FormError>{error}</FormError>

      <FormField label="Store name" htmlFor="storeName">
        <Input id="storeName" value={storeName} onChange={(e) => setStoreName(e.target.value)} placeholder="Mama Titi Kitchen" />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Owner name" htmlFor="ownerName">
          <Input id="ownerName" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="Your full name" />
        </FormField>
        <FormField label="Contact email" htmlFor="email">
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="store@example.com" />
        </FormField>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Phone number" htmlFor="phoneNumber" hint="Optional">
          <Input id="phoneNumber" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="+234…" />
        </FormField>
        <FormField label="Booth address" htmlFor="boothAddress" hint="Optional">
          <Input id="boothAddress" value={boothAddress} onChange={(e) => setBoothAddress(e.target.value)} placeholder="Block B, Stall 12" />
        </FormField>
      </div>

      <Button onClick={submit} disabled={pending}>{pending ? "Registering…" : "Register store"}</Button>
    </Card>
  );
}
