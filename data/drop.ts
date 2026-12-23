/**
 * Prima Edizione: the first numbered drop.
 *
 * LAUNCH_AT is the real opening time of the public sale, as an ISO date with its offset,
 * e.g. "2027-04-26T10:00:00+02:00". While it is null the site says the date is still to be
 * announced and shows no countdown. Never put a made-up date here: the countdown is a promise.
 */
export const LAUNCH_AT: string | null = process.env.NEXT_PUBLIC_LAUNCH_AT || null;

/** Circolo members shop this many hours before everyone else. */
export const EARLY_ACCESS_HOURS = 48;

/** Numbered pieces made per style. Fixed: the run is never extended. */
export const EDITION_SIZE = 300;

/** Numbers are shown to visitors in blocks of this size. */
const RANGE = 100;

/**
 * Numbers already sold, per product slug, as inclusive ranges: { "slug": [[1, 40], [47, 47]] }.
 * Empty until real orders exist, so the site never shows invented scarcity.
 */
export const SOLD_NUMBERS: Record<string, [number, number][]> = {};

export function isNumberSold(slug: string, n: number): boolean {
  return (SOLD_NUMBERS[slug] ?? []).some(([from, to]) => n >= from && n <= to);
}

export function isValidNumber(n: number): boolean {
  return Number.isInteger(n) && n >= 1 && n <= EDITION_SIZE;
}

export interface NumberRange {
  from: number;
  to: number;
  left: number;
}

/** How many numbers are left in each block of 100. */
export function numberRanges(slug: string): NumberRange[] {
  const out: NumberRange[] = [];
  for (let from = 1; from <= EDITION_SIZE; from += RANGE) {
    const to = Math.min(from + RANGE - 1, EDITION_SIZE);
    let left = 0;
    for (let n = from; n <= to; n++) if (!isNumberSold(slug, n)) left++;
    out.push({ from, to, left });
  }
  return out;
}

/** 47 → "047 / 300" */
export function formatNumber(n: number): string {
  return `${String(n).padStart(3, "0")} / ${EDITION_SIZE}`;
}
