"use client";

import Link from "next/link";
import { LINES, getProduct, type Line, type Product } from "@data/products";
import { useT } from "@/lib/providers";
import { lookOutfit } from "@/lib/outfit";
import { Figure, SHOTS } from "@/components/product/Figure";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { ArrowIcon } from "@/components/ui/Icons";

const TILES: Record<Line, { looks: { slugs: string[]; woman: boolean }[]; background: string }> = {
  uomo: {
    looks: [{ slugs: ["amalfi-striped-linen-shirt", "capri-braided-bracelet"], woman: false }],
    background: "radial-gradient(120% 90% at 50% 30%, #eef1f3 0%, #d5dde4 65%, #b4c0cc 100%)",
  },
  donna: {
    looks: [{ slugs: ["portofino-knitted-polo-donna", "positano-wide-linen-trousers"], woman: true }],
    background: "radial-gradient(120% 90% at 50% 30%, #dbe0e8 0%, #a9b4c4 65%, #7d8ba0 100%)",
  },
  insieme: {
    looks: [
      { slugs: ["sorrento-linen-sweater"], woman: false },
      { slugs: ["sorrento-linen-sweater", "riviera-cotton-cap"], woman: true },
    ],
    background: "radial-gradient(120% 90% at 50% 30%, #f3e9db 0%, #dcc7a8 65%, #c0a57e 100%)",
  },
};

/** Three doors right below the first screen: Uomo, Donna, Insieme. */
export function LineTiles() {
  const { t, locale } = useT();
  return (
    <section aria-labelledby="lines-title" className="mx-auto max-w-7xl px-4 py-16 md:px-8 md:py-24">
      <Reveal>
        <SectionHeading title={<span id="lines-title">{t.lines.title}</span>} subtitle={t.lines.subtitle} />
      </Reveal>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
        {LINES.map((l, i) => {
          const tile = TILES[l.slug];
          const two = tile.looks.length > 1;
          return (
            <Reveal as="li" key={l.slug} delay={i * 90} className={l.slug === "insieme" ? "col-span-2 md:col-span-1" : ""}>
              <Link
                href={`/${l.slug}`}
                className={`group relative block overflow-hidden ${l.slug === "insieme" ? "aspect-[8/5] md:aspect-[4/5]" : "aspect-[4/5]"}`}
                style={{ background: tile.background }}
              >
                <svg
                  viewBox={two ? "-110 -6 420 440" : SHOTS.full}
                  preserveAspectRatio="xMidYMin slice"
                  className="absolute inset-0 h-full w-full transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
                  aria-hidden="true"
                >
                  {tile.looks.map((look, k) => {
                    const items = look.slugs
                      .map(getProduct)
                      .filter((p): p is Product => Boolean(p))
                      .map((p) => ({ product: p, color: p.colors[two && p.art === "sweater" ? k * 2 : 0] }));
                    return (
                      <g key={k} transform={two ? `translate(${k === 0 ? -62 : 62} 0)` : undefined}>
                        <Figure outfit={lookOutfit(items, `${l.slug}-${k}`, look.woman)} id={`line-${l.slug}-${k}`} />
                      </g>
                    );
                  })}
                </svg>
                <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-navy-deep via-navy-deep/75 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-cream md:p-6">
                  <h3 className="font-serif text-2xl font-medium md:text-4xl">{l.name[locale]}</h3>
                  <p className="mt-1 hidden text-xs leading-relaxed text-cream/85 md:block">{l.blurb[locale]}</p>
                  <span className="label mt-2 inline-flex items-center gap-2 border-b border-cream/70 pb-0.5 text-[0.6rem]">
                    {t.lines.discover} <ArrowIcon />
                  </span>
                </div>
              </Link>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
