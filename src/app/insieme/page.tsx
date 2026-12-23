import type { Metadata } from "next";
import { getProductsByLine } from "@data/products";
import { siteUrl } from "@/lib/site";
import { ShopPageClient } from "../shop/ShopPageClient";

export const metadata: Metadata = {
  title: "Insieme",
  description: "I pezzi MERIDIA per lui e per lei: maglia in lino Sorrento, cappello Riviera e bracciale Capri.",
  alternates: { canonical: siteUrl("insieme/") },
};

export default function LinePage() {
  return <ShopPageClient products={getProductsByLine("insieme")} mode="line" line="insieme" />;
}
