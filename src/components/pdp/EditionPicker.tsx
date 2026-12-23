"use client";

import { formatNumber, isNumberSold, isValidNumber, numberRanges, EDITION_SIZE } from "@data/drop";
import { useT } from "@/lib/providers";
import { useCircolo } from "@/lib/engagement";
import { cn } from "@/lib/format";

/** Prima Edizione: what is left of the run, block by block, and an optional number to choose. */
export function EditionPicker({ slug, value, onChange }: { slug: string; value: string; onChange: (v: string) => void }) {
  const { t } = useT();
  const member = useCircolo();
  const n = Number(value);
  const error = value === "" ? null : !isValidNumber(n) ? t.edition.invalid : isNumberSold(slug, n) ? t.edition.taken : null;
  const offerMine = member && value !== String(member.number) && !isNumberSold(slug, member.number);

  return (
    <section aria-labelledby="edition-title" className="border border-gold/50 bg-ecru/50 p-4">
      <h2 id="edition-title" className="label text-navy">
        {t.edition.title}
      </h2>
      <p className="mt-2 text-xs leading-relaxed text-charcoal/80">{t.edition.text}</p>
      <ul className="mt-3 grid grid-cols-3 gap-1.5 text-center tabular-nums">
        {numberRanges(slug).map((r) => (
          <li key={r.from} className={cn("border border-line bg-cream px-1 py-2 text-[0.68rem]", r.left === 0 && "opacity-60")}>
            <span className={cn("block text-navy", r.left === 0 && "line-through")}>
              {r.from}–{r.to}
            </span>
            <span className="block text-taupe">{r.left === 0 ? t.edition.soldOut : `${r.left} ${t.edition.left}`}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label htmlFor="edition-number" className="text-xs text-charcoal/80">
          {t.edition.field}
          <input
            id="edition-number"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={3}
            value={value}
            onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
            placeholder={t.edition.placeholder}
            aria-invalid={Boolean(error)}
            aria-describedby="edition-status"
            className="mt-1 block h-10 w-28 border border-line bg-cream px-3 text-sm text-navy focus:border-navy focus:outline-none"
          />
        </label>
        {offerMine && (
          <button
            type="button"
            onClick={() => onChange(String(member.number))}
            className="h-10 border border-navy px-3 text-xs text-navy transition-colors hover:bg-navy hover:text-cream"
          >
            {t.edition.useMine} ({member.number})
          </button>
        )}
      </div>
      <p id="edition-status" aria-live="polite" className={cn("mt-2 text-xs", error ? "text-[#7a3b41]" : "text-navy")}>
        {error ?? (value ? `${t.edition.picked} ${formatNumber(n)}` : `1–${EDITION_SIZE}`)}
      </p>
      <p className="mt-1 text-[0.68rem] text-taupe">{t.edition.demo}</p>
    </section>
  );
}
