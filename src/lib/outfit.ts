import type { Product, ProductColor } from "@data/products";
import { isPolo, isShirt, luminance, type ArtKind } from "@/components/product/garments";
import { HAIRS, SKINS, type Outfit, type Shot } from "@/components/product/Figure";

const NAVY = "#1b2a44";
const SAND = "#d3c3a4";
const CREAM = "#ece4d3";

function seedOf(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/** Trousers that contrast with the top: navy under light tops, sand under dark ones. */
const trousersFor = (top: string) => (luminance(top) > 0.62 ? NAVY : SAND);

const isTop = (k: ArtKind) => isPolo(k) || isShirt(k) || k === "sweater";
const topKind = (k: ArtKind): "polo" | "shirt" | "sweater" => (isPolo(k) ? "polo" : isShirt(k) ? "shirt" : "sweater");

/** How a single product is shown worn. Accessories are styled with a neutral top. */
export function productOutfit(product: Product, color: ProductColor): Outfit {
  const n = seedOf(product.slug + color.id);
  // Shared pieces are shown on both a man and a woman, depending on the colour.
  const woman = product.line === "donna" || (product.line === "insieme" && n % 2 === 0);
  const base = { woman, skin: SKINS[n % SKINS.length], hair: HAIRS[n % HAIRS.length] };
  switch (product.art) {
    case "polo":
    case "polo-donna":
    case "shirt":
    case "shirt-donna":
    case "sweater":
      return { ...base, top: { kind: topKind(product.art), tone: color.hex, stripe: color.stripe }, trousers: trousersFor(color.hex) };
    case "trousers":
      return { ...base, top: { kind: "shirt", tone: "#f2efe8", stripe: "#7f9bb8" }, trousers: color.hex };
    case "cap":
      return { ...base, top: { kind: "polo", tone: CREAM }, cap: { tone: color.hex }, trousers: NAVY };
    case "bracelet":
      return {
        ...base,
        top: { kind: "shirt", tone: "#f2efe8", stripe: "#7f9bb8" },
        bracelet: { tone: color.hex, stripe: color.stripe },
        trousers: SAND,
      };
  }
}

/** The close-up that best shows the piece on the body. */
export function detailShot(product: Product): Shot {
  return product.art === "trousers" ? "legs" : product.art === "cap" ? "head" : product.art === "bracelet" ? "wrist" : "upper";
}

/** Dress one figure in a whole look (first colour of each piece unless a colour is given). */
export function lookOutfit(items: { product: Product; color: ProductColor }[], seed: string, woman = false): Outfit {
  const n = seedOf(seed);
  const tops = items.filter((i) => isTop(i.product.art));
  const sweater = tops.find((i) => i.product.art === "sweater");
  const mainTop = tops.find((i) => i.product.art !== "sweater") ?? sweater ?? null;
  const legs = items.find((i) => i.product.art === "trousers");
  const cap = items.find((i) => i.product.art === "cap");
  const bracelet = items.find((i) => i.product.art === "bracelet");
  const topTone = mainTop?.color.hex ?? CREAM;
  return {
    woman,
    skin: SKINS[n % SKINS.length],
    hair: HAIRS[(n >>> 3) % HAIRS.length],
    top: mainTop
      ? { kind: topKind(mainTop.product.art), tone: mainTop.color.hex, stripe: mainTop.color.stripe }
      : { kind: "polo", tone: CREAM },
    draped: sweater && mainTop !== sweater ? { tone: sweater.color.hex } : undefined,
    cap: cap ? { tone: cap.color.hex } : undefined,
    bracelet: bracelet ? { tone: bracelet.color.hex, stripe: bracelet.color.stripe } : undefined,
    trousers: legs?.color.hex ?? trousersFor(topTone),
  };
}
