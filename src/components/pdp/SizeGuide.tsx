"use client";

import { useState } from "react";
import { SIZES, type Measure, type Product, type Size } from "@data/products";
import { useT } from "@/lib/providers";
import { recommendSize, SIZE_ORDER, type Profile } from "@/lib/fit";
import { BODY_CHART } from "@data/sizing";
import { cn } from "@/lib/format";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";

const MEASURES: Measure[] = ["chest", "waist", "hips", "length", "sleeve", "inseam"];
const START: Record<Profile, { height: number; weight: number }> = {
  uomo: { height: 180, weight: 75 },
  donna: { height: 168, weight: 60 },
};

/** Size guide drawer: fit scale, a size finder that recommends a size, measurements (cm/in) and how to measure. */
export function SizeGuide({
  product,
  open,
  onClose,
  onSelect,
}: {
  product: Product;
  open: boolean;
  onClose: () => void;
  onSelect: (s: Size) => void;
}) {
  const { t, locale } = useT();
  const g = t.sizeGuide;
  const shared = product.line === "insieme";
  const [profile, setProfile] = useState<Profile>(product.line === "donna" ? "donna" : "uomo");
  const [height, setHeight] = useState(START[profile].height);
  const [weight, setWeight] = useState(START[profile].weight);
  const [usual, setUsual] = useState<Size | null>(null);
  const [pref, setPref] = useState<-1 | 0 | 1>(0);
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const result = recommendSize(product, height, usual, pref, weight, profile);
  const rec = result?.size;
  const chart = BODY_CHART[profile];
  const columns = MEASURES.filter((m) => SIZES.some((s) => product.measurements?.[s]?.[m] !== undefined));
  const how: Record<Measure, string> = {
    chest: g.howChest,
    waist: g.howWaist,
    hips: g.howHips,
    length: g.howLength,
    sleeve: g.howSleeve,
    inseam: g.howInseam,
  };
  const conv = (n: number) => (unit === "cm" ? n : Math.round((n / 2.54) * 10) / 10);

  return (
    <Drawer id="drawer-size-guide" open={open} onClose={onClose} title={g.title} closeLabel={t.header.close}>
      <div className="flex flex-col gap-8">
        {/* Fit scale */}
        <section>
          <h3 className="label mb-3 text-navy">{g.fit}</h3>
          <div className="relative grid grid-cols-3 text-center text-[0.7rem] text-taupe">
            <span aria-hidden="true" className="absolute left-[16%] right-[16%] top-2 h-px bg-line" />
            {g.fits.map((f, i) => (
              <span key={f} className="relative flex flex-col items-center gap-2">
                <span
                  className={cn(
                    "h-4 w-4 rounded-full border-2",
                    i === product.fit ? "border-navy bg-gold" : "border-line bg-cream",
                  )}
                />
                <span className={i === product.fit ? "font-medium text-navy" : ""}>{f}</span>
              </span>
            ))}
          </div>
          {product.model && <p className="mt-3 text-xs text-charcoal/80">{product.model[locale]}</p>}
        </section>

        {/* Size finder */}
        <section className="border border-gold/40 bg-ecru/60 p-4">
          <h3 className="font-serif text-2xl text-navy">{g.finder}</h3>
          {shared && (
            <>
              <p className="mt-4 text-xs text-charcoal/80">{g.forWho}</p>
              <div className="mt-2 grid grid-cols-2 gap-1.5" role="radiogroup" aria-label={g.forWho}>
                {(["donna", "uomo"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={profile === v}
                    onClick={() => {
                      setProfile(v);
                      setHeight(START[v].height);
                      setWeight(START[v].weight);
                      setUsual(null);
                    }}
                    className={cn(
                      "h-9 border px-1 text-[0.7rem] transition-colors",
                      profile === v ? "border-navy bg-navy text-cream" : "border-line bg-cream text-navy hover:border-navy",
                    )}
                  >
                    {v === "donna" ? g.her : g.him}
                  </button>
                ))}
              </div>
            </>
          )}
          <label className="mt-4 block text-xs text-charcoal/80">
            {g.height}: <strong className="text-navy tabular-nums">{height} cm</strong>
            <input
              type="range"
              min={145}
              max={205}
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
              className="mt-2 w-full"
            />
          </label>
          <label className="mt-4 block text-xs text-charcoal/80">
            {g.weight}: <strong className="text-navy tabular-nums">{weight} kg</strong>
            <input
              type="range"
              min={40}
              max={130}
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              className="mt-2 w-full"
            />
          </label>
          <p className="mt-4 text-xs text-charcoal/80">{g.usual}</p>
          <div className="mt-2 flex flex-wrap gap-1.5" role="radiogroup" aria-label={g.usual}>
            {[null, ...SIZE_ORDER].map((s) => (
              <button
                key={s ?? "any"}
                type="button"
                role="radio"
                aria-checked={usual === s}
                onClick={() => setUsual(s)}
                className={cn(
                  "h-8 min-w-9 border px-2 text-[0.68rem] transition-colors",
                  usual === s ? "border-navy bg-navy text-cream" : "border-line bg-cream text-navy hover:border-navy",
                )}
              >
                {s ?? g.usualAny}
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs text-charcoal/80">{g.prefer}</p>
          <div className="mt-2 grid grid-cols-3 gap-1.5" role="radiogroup" aria-label={g.prefer}>
            {([-1, 0, 1] as const).map((v, i) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={pref === v}
                onClick={() => setPref(v)}
                className={cn(
                  "h-9 border px-1 text-[0.66rem] transition-colors",
                  pref === v ? "border-navy bg-navy text-cream" : "border-line bg-cream text-navy hover:border-navy",
                )}
              >
                {g.prefs[i]}
              </button>
            ))}
          </div>
          {rec && (
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4" aria-live="polite">
              <p className="text-sm text-navy">
                {g.result} <strong className="font-serif text-3xl align-middle">{rec}</strong>
              </p>
              <Button
                size="sm"
                onClick={() => {
                  onSelect(rec);
                  onClose();
                }}
              >
                {g.select} {rec}
              </Button>
            </div>
          )}
          {result?.outside && <p className="mt-2 text-xs font-medium text-chocolate">{g[result.outside]}</p>}
          {result?.soldOut && <p className="mt-2 text-xs font-medium text-chocolate">{g.idealSoldOut.replace("{s}", result.soldOut)}</p>}
          {shared && profile === "donna" && <p className="mt-2 text-xs text-charcoal/80">{g.sharedNote}</p>}
          <p className="mt-2 text-[0.68rem] text-taupe">{g.estimate}</p>
        </section>

        {/* Measurements */}
        {product.measurements && (
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="label text-navy">{g.measurements}</h3>
              <div className="flex border border-line" role="group" aria-label="Unit">
                {(["cm", "in"] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    aria-pressed={unit === u}
                    onClick={() => setUnit(u)}
                    className={cn("px-3 py-1 text-[0.66rem] uppercase", unit === u ? "bg-navy text-cream" : "text-navy")}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
            <table className="w-full text-center text-xs tabular-nums">
              <thead>
                <tr className="border-b border-line text-taupe">
                  <th className="py-2 text-left font-normal"> </th>
                  {columns.map((m) => (
                    <th key={m} className="py-2 font-normal">
                      {g[m]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SIZE_ORDER.filter((s) => product.measurements?.[s]).map((s) => {
                  const m = product.measurements![s]!;
                  return (
                    <tr key={s} className={cn("border-b border-line", rec === s && "bg-gold/15 font-medium text-navy")}>
                      <td className="py-2 text-left font-medium text-navy">{s}</td>
                      {columns.map((c) => (
                        <td key={c}>{m[c] === undefined ? "–" : conv(m[c])}</td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="mt-2 text-[0.68rem] text-taupe">{g.note}</p>
          </section>
        )}

        {/* Body measurements for the chosen line */}
        <section>
          <h3 className="label mb-3 text-navy">
            {g.body} · {profile === "donna" ? g.her : g.him}
          </h3>
          <table className="w-full text-center text-xs tabular-nums">
            <thead>
              <tr className="border-b border-line text-taupe">
                <th className="py-2 text-left font-normal"> </th>
                <th className="py-2 font-normal">IT</th>
                {chart.columns.map((m) => (
                  <th key={m} className="py-2 font-normal">
                    {g[m]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {chart.rows.map((row) => (
                <tr key={row.size} className="border-b border-line">
                  <td className="py-2 text-left font-medium text-navy">{row.size}</td>
                  <td>{row.it}</td>
                  {row.measures.map((v, i) => (
                    <td key={i}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-[0.68rem] text-taupe">{g.bodyNote}</p>
        </section>

        <section>
          <h3 className="label mb-3 text-navy">{g.how}</h3>
          <ul className="flex flex-col gap-1.5 text-xs text-charcoal/80">
            {columns.map((m) => (
              <li key={m}>{how[m]}</li>
            ))}
          </ul>
          <p className="mt-3 text-xs italic text-taupe">{g.tip}</p>
        </section>
      </div>
    </Drawer>
  );
}
