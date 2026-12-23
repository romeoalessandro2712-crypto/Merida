import type { Metadata } from "next";
import { PRODUCTS } from "@data/products";
import { siteUrl } from "@/lib/site";
import { ShopPageClient } from "./ShopPageClient";

export const metadata: Metadata = {
  title: "Shop — tutti i capi",
  description: "La Prima Edizione MERIDIA per uomo e donna: camicie in lino, polo a righe, pantaloni, maglia, cappello e bracciale. Spedizione gratuita sopra i 149 €.",
  alternates: { canonical: siteUrl("shop/") },
};

export default function ShopPage() {
  return <ShopPageClient products={PRODUCTS} mode="shop" />;
}
