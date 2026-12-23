"use client";

import { useState } from "react";
import { formatNumber, isNumberSold, isValidNumber } from "@data/drop";
import { getProduct, type Product, type Size } from "@data/products";
import { useCart, useT, useUI } from "@/lib/providers";
import { bundleRate, pct } from "@/lib/pricing";
import { cn, formatPrice } from "@/lib/format";
import { flyToCart } from "@/lib/fly-to-cart";
import { productOutfit } from "@/lib/outfit";
import { ProductImage } from "@/components/product/ProductImage";
import { SizeSelector } from "@/components/product/SizeSelector";
import { Button } from "@/components/ui/Button";
import { useCircolo } from "@/lib/engagement";

/** "Il Numero Doppio": the men's and women's versions of one shirt, added together with one shared number. */
export function ShopThePair({ product, colorId, size }: { product: Product; colorId: string; size?: Size }) {
  const { t, locale } = useT();
  const { add } = useCart();
  const { notify, open } = useUI();
  const member = useCircolo();
  const other = product.pairWith ? getProduct(product.pairWith) : undefined;
  // Until the visitor picks here, this shirt follows the size chosen at the top of the page.
  const [picked, setPicked] = useState<Record<string, Size | undefined>>({});
  const [typed, setTyped] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!other) return null;
  const pieces = product.line === "donna" ? [other, product] : [product, other];
  const sizeOf = (p: Product) => picked[p.id] ?? (p.id === product.id ? size : undefined);
  const colorOf = (p: Product) => p.colors.find((c) => c.id === colorId) ?? p.colors[0];
  const value = typed ?? (member ? String(member.number) : "");
  const n = Number(value);
  const sum = pieces.reduce((s, p) => s + p.price, 0);
  const rate = bundleRate(pieces.length);
  const final = Math.round(sum * (1 - rate) * 100) / 100;

  function addPair(source: Element) {
    if (!pieces.every(sizeOf)) return setError(t.pair.sizes);
    if (!isValidNumber(n) || pieces.some((p) => isNumberSold(p.slug, n))) return setError(t.pair.need);
    setError(null);
    for (const p of pieces) add(p.id, colorOf(p).id, sizeOf(p)!, 1, n);
    flyToCart(source, colorOf(product).hex);
    notify(t.pair.added);
    window.setTimeout(() => open("cart"), 450);
  }

  return (
    <section aria-labelledby="pair-title" className="mt-10 border border-gold/60 bg-navy-deep p-5 text-cream">
      <span className="label text-[0.6rem] text-gold-light">{t.pair.label}</span>
      <h2 id="pair-title" className="mt-1 font-serif text-3xl font-medium">
        {t.pair.title}
      </h2>
      <p className="mt-2 text-xs leading-relaxed text-cream/80">{t.pair.text}</p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {pieces.map((p) => {
          const color = colorOf(p);
          return (
            <div key={p.id}>
              <ProductImage
                alt={`${p.name} — ${color.name[locale]}`}
                art={p.art}
                tone={color.hex}
                stripe={color.stripe}
                model={{ outfit: productOutfit(p, color), shot: "upper" }}
                sizes="240px"
                monogram={false}
              />
              <p className="mt-3 text-xs text-cream/80">{p.line === "donna" ? t.pair.her : t.pair.him}</p>
              <div className="mt-2 bg-cream p-2">
                <SizeSelector
                  compact
                  label={p.line === "donna" ? t.pair.her : t.pair.him}
                  sizes={p.sizes}
                  soldOut={p.soldOut}
                  value={sizeOf(p)}
                  onChange={(s) => {
                    setPicked((prev) => ({ ...prev, [p.id]: s }));
                    setError(null);
                  }}
                  name={`pair-${p.id}`}
                />
              </div>
            </div>
          );
        })}
      </div>

      <label htmlFor="pair-number" className="mt-5 block text-xs text-cream/80">
        {t.pair.number}
      </label>
      <div className="mt-1 flex items-center gap-3">
        <input
          id="pair-number"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={3}
          value={value}
          onChange={(e) => {
            setTyped(e.target.value.replace(/\D/g, ""));
            setError(null);
          }}
          placeholder={t.edition.placeholder}
          aria-describedby="pair-status"
          className="h-11 w-24 border border-cream/40 bg-transparent px-3 text-sm text-cream placeholder:text-cream/60 focus:border-gold focus:outline-none"
        />
        <p className="font-serif text-xl tabular-nums text-gold-light">{isValidNumber(n) ? formatNumber(n) : ""}</p>
      </div>
      <p id="pair-status" role="status" className={cn("mt-2 text-xs", error ? "font-medium text-gold-light" : "text-cream/70")}>
        {error ?? t.pair.suggested}
      </p>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-cream/15 pt-4">
        <div>
          <p className="text-xs text-cream/70">{t.pair.total}</p>
          <p className="font-serif text-2xl">
            {rate > 0 && <s className="mr-2 text-base text-cream/60">{formatPrice(sum, locale)}</s>}
            {formatPrice(final, locale)}
            {rate > 0 && <span className="label ml-2 align-middle text-[0.6rem] text-gold-light">-{pct(rate)}</span>}
          </p>
        </div>
        <Button size="sm" variant="light" onClick={(e) => addPair(e.currentTarget)}>
          {t.pair.add}
        </Button>
      </div>
      <p className="mt-3 text-[0.68rem] text-cream/70">
        {t.pair.pouch} {t.edition.demo}
      </p>
    </section>
  );
}
