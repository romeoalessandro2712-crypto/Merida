"use client";

import { EARLY_ACCESS_HOURS, LAUNCH_AT } from "@data/drop";
import { PRODUCTS, type Locale } from "@data/products";
import { useT } from "@/lib/providers";
import { splitDuration, useCircolo, useNow } from "@/lib/engagement";
import { Aurora } from "@/components/brand/Aurora";
import { Guilloche } from "@/components/brand/Guilloche";
import { Ornament } from "@/components/brand/Ornament";
import { CrestMedallion } from "@/components/brand/CrestMedallion";
import { ProductGrid } from "@/components/product/ProductGrid";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

const LAUNCH = LAUNCH_AT ? Date.parse(LAUNCH_AT) : null;
if (LAUNCH !== null && Number.isNaN(LAUNCH)) throw new Error(`LAUNCH_AT in data/drop.ts is not a valid date: ${LAUNCH_AT}`);

/** Always Italian time, whatever the visitor's own time zone. */
const when = (ms: number, locale: Locale) =>
  new Intl.DateTimeFormat(locale === "it" ? "it-IT" : "en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Rome",
    timeZoneName: "short",
  }).format(ms);

export function DropClient() {
  const { t } = useT();
  return (
    <>
      <section className="grain relative isolate overflow-clip bg-navy-deep text-cream">
        <Aurora />
        <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 w-[120vmax] -translate-x-1/2 -translate-y-1/2 text-gold opacity-[0.12]">
          <Guilloche />
        </div>
        <div className="mx-auto flex max-w-4xl flex-col items-center px-4 py-16 text-center md:py-24">
          <CrestMedallion size="md" />
          <span className="label mt-10 text-gold-light">{t.drop.label}</span>
          <h1 className="mt-3 font-serif text-5xl font-medium md:text-7xl">{t.drop.title}</h1>
          <Ornament className="mt-5" />
          <p className="mt-5 max-w-lg text-sm leading-relaxed text-cream/80">{t.drop.intro}</p>
          <Opening />
          <p className="mt-10 max-w-lg text-[0.7rem] leading-relaxed text-cream/70">{t.drop.demo}</p>
        </div>
      </section>

      <section aria-labelledby="rules-title" className="mx-auto max-w-7xl px-4 py-16 md:px-8 md:py-24">
        <Reveal>
          <SectionHeading title={<span id="rules-title">{t.drop.rulesTitle}</span>} />
        </Reveal>
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {t.drop.rules.map((r) => (
            <li key={r.t} className="border-t border-gold pt-4">
              <h3 className="font-serif text-2xl text-navy">{r.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/80">{r.d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="pieces" aria-labelledby="pieces-title" className="mx-auto max-w-7xl scroll-mt-24 border-t border-line px-4 py-16 md:px-8 md:py-24">
        <Reveal>
          <SectionHeading title={<span id="pieces-title">{t.drop.piecesTitle}</span>} />
        </Reveal>
        <ProductGrid products={PRODUCTS} columns={4} />
      </section>
    </>
  );
}

/** The honest part: a real countdown when a date exists, a plain sentence when it doesn't. */
function Opening() {
  const { t, locale } = useT();
  const now = useNow(1000);
  const member = useCircolo();

  if (LAUNCH === null) {
    return (
      <div className="mt-10 w-full max-w-xl border border-gold/50 px-6 py-8">
        <p className="font-serif text-3xl text-gold-light">{t.drop.tba}</p>
        <p className="mt-3 text-sm leading-relaxed text-cream/80">{t.drop.tbaText}</p>
        <Actions member={Boolean(member)} />
      </div>
    );
  }

  const early = LAUNCH - EARLY_ACCESS_HOURS * 3_600_000;
  const target = member ? early : LAUNCH;
  const open = now !== null && now >= target;
  const membersOpen = now !== null && now >= early && now < LAUNCH;
  const parts = now === null ? null : splitDuration(target - now);

  return (
    <div className="mt-10 w-full max-w-xl border border-gold/50 px-4 py-8 sm:px-6">
      {open ? (
        <p className="font-serif text-3xl text-gold-light">{membersOpen ? t.drop.membersOpen : t.drop.isOpen}</p>
      ) : (
        <>
          <p className="label text-gold-light">{member ? t.drop.youAreIn : t.drop.opens}</p>
          <div role="timer" className="mt-4 grid grid-cols-4 gap-2">
            {t.drop.units.map((u, i) => (
              <div key={u}>
                <span className="block font-serif text-4xl tabular-nums md:text-6xl">
                  {parts ? String(parts[i]).padStart(2, "0") : "––"}
                </span>
                <span className="text-[0.68rem] text-cream/75">{u}</span>
              </div>
            ))}
          </div>
          {membersOpen && <p className="mt-4 text-sm text-gold-light">{t.drop.membersOpen}</p>}
        </>
      )}
      <dl className="mt-6 grid gap-3 border-t border-cream/15 pt-5 text-sm sm:grid-cols-2">
        {[
          [t.drop.members, early] as const,
          [t.drop.openAt, LAUNCH] as const,
        ].map(([label, ms]) => (
          <div key={label}>
            <dt className="text-xs text-cream/70">{label}</dt>
            <dd className="mt-0.5">{when(ms, locale)}</dd>
          </div>
        ))}
      </dl>
      <Actions member={Boolean(member)} />
    </div>
  );
}

function Actions({ member }: { member: boolean }) {
  const { t } = useT();
  return (
    <div className="mt-7 flex flex-wrap justify-center gap-3">
      {!member && (
        <ButtonLink href="/circolo" variant="light">
          {t.drop.join}
        </ButtonLink>
      )}
      <a
        href="#pieces"
        className="label inline-flex h-12 items-center border border-gold/60 px-7 text-cream transition-colors hover:bg-gold hover:text-navy-deep"
      >
        {t.drop.shop}
      </a>
    </div>
  );
}
