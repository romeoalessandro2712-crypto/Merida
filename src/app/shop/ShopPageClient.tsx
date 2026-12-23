"use client";

import type { CategorySlug, Line, Product } from "@data/products";
import { CATEGORIES, LINES } from "@data/products";
import { useT } from "@/lib/providers";
import { CollectionView } from "@/components/shop/CollectionView";

export function ShopPageClient({
  products,
  mode,
  category,
  line,
}: {
  products: Product[];
  mode: "shop" | "new-in" | "best-sellers" | "category" | "line";
  category?: CategorySlug;
  line?: Line;
}) {
  const { t, locale } = useT();
  const cat = category ? CATEGORIES.find((c) => c.slug === category) : undefined;

  const ln = line ? LINES.find((l) => l.slug === line) : undefined;

  const title =
    ln ? ln.name[locale] : mode === "new-in" ? t.shop.newIn : mode === "best-sellers" ? t.shop.bestSellers : cat ? cat.name[locale] : t.shop.allProducts;

  return (
    <CollectionView
      products={products}
      title={title}
      intro={(ln ?? cat)?.blurb[locale]}
      lockedCategory={category}
      lockedLine={line}
      activeSlug={line ?? (mode === "category" ? category : mode)}
    />
  );
}
