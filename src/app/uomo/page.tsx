import type { Metadata } from "next";
import { getProductsByLine } from "@data/products";
import { siteUrl } from "@/lib/site";
import { ShopPageClient } from "../shop/ShopPageClient";

export const metadata: Metadata = {
  title: "Uomo",
  description: "La linea uomo MERIDIA: camicia in lino Amalfi e polo Portofino, più maglia, cappello e bracciale da condividere.",
  alternates: { canonical: siteUrl("uomo/") },
};

export default function LinePage() {
  return <ShopPageClient products={getProductsByLine("uomo")} mode="line" line="uomo" />;
}
