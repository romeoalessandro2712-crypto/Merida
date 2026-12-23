import type { Metadata } from "next";
import { getProductsByLine } from "@data/products";
import { siteUrl } from "@/lib/site";
import { ShopPageClient } from "../shop/ShopPageClient";

export const metadata: Metadata = {
  title: "Donna",
  description: "La linea donna MERIDIA: camicia in lino Amalfi, polo in maglia Portofino e pantaloni Positano, più maglia, cappello e bracciale.",
  alternates: { canonical: siteUrl("donna/") },
};

export default function LinePage() {
  return <ShopPageClient products={getProductsByLine("donna")} mode="line" line="donna" />;
}
