"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Store, Pencil, X, Check } from "lucide-react";
import type { Vendor, VendorProduct } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, FormField, FormError } from "@/components/ui/Input";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { formatNaira } from "@/lib/utils";
import {
  updateVendorAction, addGalleryImageAction, deleteGalleryImageAction,
  addProductAction, updateProductAction, deleteProductAction,
} from "@/lib/vendors/actions";

const nairaToKobo = (naira: string) => Math.round((Number(naira) || 0) * 100);

export function VendorProfileManager({
  vendor, galleryUrlById, productThumbById,
}: {
  vendor: Vendor;
  galleryUrlById: Record<string, string | null>;
  productThumbById: Record<string, string | null>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // run a server action, surface errors, refresh server data on success
  function run(action: () => Promise<{ ok: true } | { ok: false; error: string }>, after?: () => void) {
    setError(null);
    startTransition(async () => {
      const res = await action();
      if (res.ok) { after?.(); router.refresh(); }
      else setError(res.error);
    });
  }

  // ── Booth location ──────────────────────────────────────────────────────────
  const [lat, setLat] = useState(vendor.boothLat != null ? String(vendor.boothLat) : "");
  const [lng, setLng] = useState(vendor.boothLng != null ? String(vendor.boothLng) : "");

  function saveBooth() {
    run(() => updateVendorAction({
      boothLat: lat.trim() ? Number(lat) : undefined,
      boothLng: lng.trim() ? Number(lng) : undefined,
    }));
  }

  // ── Product add draft ───────────────────────────────────────────────────────
  const [pName, setPName] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pThumb, setPThumb] = useState<string | null>(null);

  function addProduct() {
    if (!pName.trim()) { setError("Product name is required."); return; }
    run(
      () => addProductAction({
        productName: pName.trim(),
        priceKobo: nairaToKobo(pPrice),
        thumbnailKey: pThumb ?? undefined,
      }),
      () => { setPName(""); setPPrice(""); setPThumb(null); },
    );
  }

  return (
    <div className="space-y-6">
      <FormError>{error}</FormError>

      {/* Store info — set at registration; booth coords are editable (spec) */}
      <Card className="space-y-4 p-5">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-brand-tint text-brand-ink">
            <Store className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 className="truncate font-semibold text-ink">{vendor.storeName}</h2>
            <p className="truncate text-sm text-muted">{vendor.ownerName} · {vendor.email}</p>
          </div>
        </div>
        {vendor.boothAddress && <p className="text-sm text-muted">Booth: {vendor.boothAddress}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Booth latitude" htmlFor="lat" hint="For “near me” discovery">
            <Input id="lat" inputMode="decimal" value={lat} onChange={(e) => setLat(e.target.value)} placeholder="6.4281" />
          </FormField>
          <FormField label="Booth longitude" htmlFor="lng" hint="WGS-84 coordinates">
            <Input id="lng" inputMode="decimal" value={lng} onChange={(e) => setLng(e.target.value)} placeholder="3.4219" />
          </FormField>
        </div>
        <Button variant="secondary" size="sm" onClick={saveBooth} disabled={pending}>Save booth location</Button>
      </Card>

      {/* Gallery */}
      <Card className="space-y-4 p-5">
        <h2 className="font-semibold text-ink">Gallery</h2>
        {vendor.gallery.length > 0 && (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {vendor.gallery.map((g) => (
              <div key={g.id} className="group relative aspect-square overflow-hidden rounded-lg bg-hairline">
                {galleryUrlById[g.id] ? (
                  /* eslint-disable-next-line @next/next/no-img-element -- signed/CDN URL, not an optimisable asset */
                  <img src={galleryUrlById[g.id]!} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="grid h-full place-items-center text-faint"><Store className="h-5 w-5" aria-hidden /></span>
                )}
                <button
                  type="button"
                  onClick={() => run(() => deleteGalleryImageAction(g.id))}
                  disabled={pending}
                  aria-label="Delete image"
                  className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-ink/55 text-white opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
        <div>
          <p className="mb-2 text-sm font-medium text-ink">Add an image</p>
          <ImageUpload
            type="gallery"
            fallback={<Plus className="h-5 w-5" />}
            disabled={pending}
            onUploaded={(key) => run(() => addGalleryImageAction(key))}
          />
        </div>
      </Card>

      {/* Products / price list */}
      <Card className="space-y-4 p-5">
        <h2 className="font-semibold text-ink">Price list</h2>

        {vendor.products.length > 0 && (
          <div className="divide-y divide-hairline">
            {vendor.products.map((p) => (
              <ProductRow
                key={p.id}
                product={p}
                thumbUrl={productThumbById[p.id]}
                pending={pending}
                onSave={(dto, done) => run(() => updateProductAction(p.id, dto), done)}
                onDelete={() => run(() => deleteProductAction(p.id))}
              />
            ))}
          </div>
        )}

        {/* Add product */}
        <div className="space-y-3 rounded-[12px] border border-dashed border-hairline-strong p-4">
          <p className="text-sm font-medium text-ink">Add a product</p>
          <div className="flex items-start gap-3">
            <ImageUpload
              type="gallery"
              fallback={<Plus className="h-5 w-5" />}
              disabled={pending}
              onUploaded={(key) => setPThumb(key)}
            />
            <span className="pt-1 text-xs text-muted">Optional thumbnail</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Product name" aria-label="Product name" />
            <Input inputMode="decimal" value={pPrice} onChange={(e) => setPPrice(e.target.value)} placeholder="Price (₦) — 0 for free" aria-label="Price in naira" />
          </div>
          <Button size="sm" onClick={addProduct} disabled={pending}><Plus className="h-4 w-4" /> Add product</Button>
        </div>
      </Card>
    </div>
  );
}

function ProductRow({
  product, thumbUrl, pending, onSave, onDelete,
}: {
  product: VendorProduct;
  thumbUrl?: string | null;
  pending: boolean;
  onSave: (dto: { productName: string; priceKobo: number }, done: () => void) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(product.productName);
  const [price, setPrice] = useState(String(product.priceKobo / 100));

  if (editing) {
    return (
      <div className="flex items-center gap-2 py-3">
        <Input value={name} onChange={(e) => setName(e.target.value)} aria-label="Product name" className="flex-1" />
        <Input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} aria-label="Price in naira" className="w-28" />
        <button
          type="button"
          onClick={() => onSave({ productName: name.trim(), priceKobo: nairaToKobo(price) }, () => setEditing(false))}
          disabled={pending || !name.trim()}
          aria-label="Save" className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-brand text-white disabled:opacity-50"
        >
          <Check className="h-4 w-4" />
        </button>
        <button
          type="button" onClick={() => { setEditing(false); setName(product.productName); setPrice(String(product.priceKobo / 100)); }}
          aria-label="Cancel" className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] text-muted hover:bg-hairline/60"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 py-3">
      <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-[10px] bg-hairline text-faint">
        {thumbUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element -- signed/CDN URL, not an optimisable asset */
          <img src={thumbUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <Store className="h-4 w-4" aria-hidden />
        )}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{product.productName}</span>
      <span className="text-sm font-semibold text-brand-ink">
        {product.priceKobo === 0 ? "Free" : formatNaira(product.priceKobo)}
      </span>
      <button type="button" onClick={() => setEditing(true)} disabled={pending} aria-label="Edit" className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] text-muted hover:bg-hairline/60 disabled:opacity-50">
        <Pencil className="h-4 w-4" />
      </button>
      <button type="button" onClick={onDelete} disabled={pending} aria-label="Delete" className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] text-coral-ink hover:bg-coral-tint disabled:opacity-50">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
