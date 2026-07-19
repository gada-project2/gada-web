"use client";
import { useState, useTransition } from "react";
import { Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, FormField, FormError } from "@/components/ui/Input";
import { sendFindMeAction } from "@/lib/safety/actions";

/**
 * Send a Find Me request to an ICE contact. The API needs the recipient's user
 * id; ICE contacts (name/phone only) don't expose one on the web, so we collect
 * it directly. TODO(contact-userid): pick from contacts once they carry a userId.
 */
export function SendFindMe() {
  const [receiverId, setReceiverId] = useState("");
  const [gadaringId, setGadaringId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();

  function submit() {
    setError(null);
    setSent(false);
    if (!receiverId.trim()) { setError("Enter the contact's user ID."); return; }
    startTransition(async () => {
      const res = await sendFindMeAction(receiverId, gadaringId || undefined);
      if (res.ok) { setSent(true); setReceiverId(""); setGadaringId(""); }
      else setError(res.error); // 403 → "receiver is not in your ICE contact list"
    });
  }

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold text-ink">Send a Find Me</h2>
        <p className="text-sm text-muted">
          Ask an emergency contact to share where they are. They must have added you as an ICE contact.
        </p>
      </div>
      <Card className="space-y-4 p-5">
        <FormError>{error}</FormError>
        <FormField label="Contact user ID" htmlFor="receiverId">
          <Input id="receiverId" value={receiverId} onChange={(e) => setReceiverId(e.target.value)} placeholder="usr_…" />
        </FormField>
        <FormField label="Gadaring ID" htmlFor="gadaringId" hint="Optional — adds “at this gadaring” context">
          <Input id="gadaringId" value={gadaringId} onChange={(e) => setGadaringId(e.target.value)} placeholder="gad_…" />
        </FormField>
        <div className="flex items-center gap-3">
          <Button onClick={submit} disabled={pending}><Send className="h-4 w-4" /> {pending ? "Sending…" : "Send request"}</Button>
          {sent && <span className="inline-flex items-center gap-1 text-sm text-brand-ink"><CheckCircle2 className="h-4 w-4" /> Sent</span>}
        </div>
      </Card>
    </section>
  );
}
