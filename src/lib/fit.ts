import type { Line, Product, Size } from "@data/products";

export const SIZE_ORDER: Size[] = ["XS", "S", "M", "L", "XL"];

/** Height bands calibrated so the 185 cm model lands on M. */
export function sizeForHeight(cm: number): Size {
  if (cm < 170) return "XS";
  if (cm < 177) return "S";
  if (cm < 186) return "M";
  if (cm < 193) return "L";
  return "XL";
}

/** Weight vs. a typical weight for the height (height − 105 kg) shifts one size up or down. */
export function weightShift(heightCm: number, weightKg: number): -1 | 0 | 1 {
  const diff = weightKg - (heightCm - 105);
  return diff > 10 ? 1 : diff < -12 ? -1 : 0;
}

export type Profile = Exclude<Line, "insieme">;

/**
 * Women's estimate from height and weight, calibrated so the 170 cm / 60 kg reference lands on S.
 * Women's sizes follow girth more than height, so weight leads and height only corrects it.
 */
export function womenSize(heightCm: number, weightKg: number): Size {
  const w = weightKg - 0.4 * (heightCm - 168);
  if (w < 53) return "XS";
  if (w < 62) return "S";
  if (w < 71) return "M";
  if (w < 81) return "L";
  return "XL";
}

/** Position on SIZE_ORDER before looking at stock. Can fall outside the scale (below XS, above XL). */
function idealIndex(p: Product, heightCm: number, usual: Size | null, pref: -1 | 0 | 1, weightKg: number | undefined, profile: Profile): number {
  if (profile === "donna") {
    const base = SIZE_ORDER.indexOf(usual ?? womenSize(heightCm, weightKg ?? 60));
    // Shared pieces are graded on men's sizes, so a woman usually takes one size down.
    return base + pref - (p.line === "insieme" ? 1 : 0);
  }
  const bodyShift = usual || weightKg === undefined ? 0 : weightShift(heightCm, weightKg);
  return SIZE_ORDER.indexOf(usual ?? sizeForHeight(heightCm)) + bodyShift + pref;
}

/**
 * Starts from the size you usually wear (or your height and weight), shifts one size
 * for a closer/looser preference, then moves to the nearest size in stock.
 * `outside` says when the estimate falls off the end of the sizes this piece is made in.
 */
export function recommendSize(
  p: Product,
  heightCm: number,
  usual: Size | null,
  pref: -1 | 0 | 1,
  weightKg?: number,
  profile: Profile = "uomo",
): { size: Size; outside: "smaller" | "larger" | null; soldOut: Size | null } | null {
  const available = p.sizes.filter((s) => !p.soldOut?.includes(s));
  if (available.length === 0) return null;
  const ideal = idealIndex(p, heightCm, usual, pref, weightKg, profile);
  const made = p.sizes.map((s) => SIZE_ORDER.indexOf(s)).filter((n) => n >= 0);
  const outside = ideal < Math.min(...made) ? "smaller" : ideal > Math.max(...made) ? "larger" : null;
  const i = Math.max(0, Math.min(SIZE_ORDER.length - 1, ideal));
  // The best size exists but is out of stock: say so instead of quietly suggesting another.
  const best = SIZE_ORDER[i];
  const soldOut = !outside && p.soldOut?.includes(best) ? best : null;
  for (let step = 0; step < SIZE_ORDER.length; step++) {
    for (const j of [i + step, i - step]) {
      const s = SIZE_ORDER[j];
      if (s && available.includes(s)) return { size: s, outside, soldOut };
    }
  }
  return { size: available[0], outside, soldOut };
}
