"use client";

import { useState, type FormEvent } from "react";
import { formatNumber, isValidNumber } from "@data/drop";
import { LINES } from "@data/products";
import { useT, useUI } from "@/lib/providers";
import { circoloStore, useCircolo, type CircoloMember } from "@/lib/engagement";
import { cn } from "@/lib/format";
import { Aurora } from "@/components/brand/Aurora";
import { Guilloche } from "@/components/brand/Guilloche";
import { CrestMedallion } from "@/components/brand/CrestMedallion";
import { Ornament } from "@/components/brand/Ornament";
import { Button, ButtonLink } from "@/components/ui/Button";

const SIZE_OPTIONS = { uomo: ["S", "M", "L", "XL"], donna: ["XS", "S", "M", "L"] } as const;
type Errors = Partial<Record<"email" | "size" | "number", string>>;

export function CircoloClient() {
  const { t } = useT();
  const member = useCircolo();
  const [editing, setEditing] = useState(false);

  return (
    <section className="grain relative isolate -mb-24 overflow-clip bg-navy-deep pb-24 text-cream">
      <Aurora />
      <div className="pointer-events-none absolute left-1/2 top-1/3 -z-10 w-[120vmax] -translate-x-1/2 -translate-y-1/2 text-gold opacity-[0.1]">
        <Guilloche />
      </div>
      <div className="mx-auto max-w-5xl px-4 py-14 md:py-20">
        <div className="flex flex-col items-center text-center">
          <CrestMedallion size="md" />
          <h1 className="mt-10 font-serif text-4xl font-medium md:text-6xl">{t.circolo.title}</h1>
          <Ornament className="mt-5" />
          <p className="mt-5 max-w-lg text-sm leading-relaxed text-cream/80">{t.circolo.intro}</p>
        </div>

        <div className="mx-auto mt-12 max-w-md">
          {member && !editing ? (
            <MemberView member={member} onEdit={() => setEditing(true)} />
          ) : (
            <JoinForm member={member} onDone={() => setEditing(false)} />
          )}
        </div>

        <div className="mt-20 border-t border-cream/15 pt-12">
          <h2 className="text-center font-serif text-3xl font-medium">{t.circolo.howTitle}</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {t.circolo.how.map((step, i) => (
              <li key={step.t} className="text-center">
                <span className="font-serif text-4xl text-gold-light">{i + 1}</span>
                <h3 className="mt-2 font-serif text-xl">{step.t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-cream/75">{step.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function MemberView({ member, onEdit }: { member: CircoloMember; onEdit: () => void }) {
  const { t, locale } = useT();
  const { notify } = useUI();
  return (
    <div className="text-center">
      <h2 className="font-serif text-3xl font-medium">{t.circolo.doneTitle}</h2>
      <p className="mt-2 text-sm leading-relaxed text-cream/80">{t.circolo.doneText}</p>
      <div className="relative mt-7 aspect-[8/5] overflow-hidden rounded-xl border border-gold/60 bg-navy p-6 text-left shadow-[0_40px_70px_-30px_rgba(0,0,0,0.8)]">
        <div className="pointer-events-none absolute -right-1/4 top-1/2 w-full -translate-y-1/2 text-gold opacity-20" aria-hidden="true">
          <Guilloche />
        </div>
        <div className="relative flex h-full flex-col justify-between">
          <div className="flex items-start justify-between">
            <span className="font-serif text-xl tracking-[0.25em]">MERIDIA</span>
            <span className="label text-[0.58rem] text-gold-light">{t.circolo.card}</span>
          </div>
          <div className="flex items-end justify-between">
            <span className="font-serif text-4xl tabular-nums text-gold-light">{formatNumber(member.number)}</span>
            <span className="text-xs text-cream/80">
              {LINES.find((l) => l.slug === member.line)?.name[locale]} · {member.size}
            </span>
          </div>
        </div>
      </div>
      <ButtonLink href="/drop" variant="light" className="mt-7 w-full">
        {t.circolo.shop}
      </ButtonLink>
      <div className="mt-5 flex justify-center gap-6 text-xs">
        <button type="button" onClick={onEdit} className="underline underline-offset-4 hover:text-gold-light">
          {t.circolo.edit}
        </button>
        <button
          type="button"
          onClick={() => {
            circoloStore.set(null);
            notify(t.circolo.removed);
          }}
          className="underline underline-offset-4 hover:text-gold-light"
        >
          {t.circolo.remove}
        </button>
      </div>
      <p className="mt-5 text-[0.7rem] leading-relaxed text-cream/70">{t.circolo.demo}</p>
    </div>
  );
}

function JoinForm({ member, onDone }: { member: CircoloMember | null; onDone: () => void }) {
  const { t, locale } = useT();
  const [email, setEmail] = useState(member?.email ?? "");
  const [line, setLine] = useState<"uomo" | "donna">(member?.line ?? "donna");
  const [size, setSize] = useState(member?.size ?? "");
  const [number, setNumber] = useState(member ? String(member.number) : "");
  const [errors, setErrors] = useState<Errors>({});

  function submit(e: FormEvent) {
    e.preventDefault();
    const next: Errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = t.circolo.invalidEmail;
    if (!size) next.size = t.circolo.invalidSize;
    if (!isValidNumber(Number(number))) next.number = t.circolo.invalidNumber;
    setErrors(next);
    const first = (["email", "size", "number"] as const).find((k) => next[k]);
    if (first) {
      document.getElementById(`circolo-${first}`)?.focus();
      return;
    }
    circoloStore.set({ email, line, size, number: Number(number), joinedAt: Date.now() });
    onDone();
  }

  const input =
    "mt-1.5 h-12 w-full border border-cream/40 bg-transparent px-3 text-sm text-cream placeholder:text-cream/60 focus:border-gold focus:outline-none";
  const chip = (on: boolean) =>
    cn("h-11 flex-1 border text-sm transition-colors", on ? "border-gold bg-gold text-navy-deep" : "border-cream/40 text-cream hover:border-gold");
  const err = (k: keyof Errors) =>
    errors[k] && (
      <p id={`circolo-${k}-error`} className="mt-1.5 text-xs font-medium text-gold-light">
        {errors[k]}
      </p>
    );

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <div>
        <label htmlFor="circolo-email" className="text-xs text-cream/80">
          {t.circolo.email}
        </label>
        <input
          id="circolo-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "circolo-email-error" : undefined}
          className={input}
        />
        {err("email")}
      </div>
      <div>
        <p className="text-xs text-cream/80">{t.circolo.line}</p>
        <div role="radiogroup" aria-label={t.circolo.line} className="mt-1.5 flex gap-2">
          {(["donna", "uomo"] as const).map((l) => (
            <button
              key={l}
              type="button"
              role="radio"
              aria-checked={line === l}
              onClick={() => {
                setLine(l);
                if (!(SIZE_OPTIONS[l] as readonly string[]).includes(size)) setSize("");
              }}
              className={chip(line === l)}
            >
              {LINES.find((x) => x.slug === l)?.name[locale]}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs text-cream/80">{t.circolo.size}</p>
        <div
          id="circolo-size"
          tabIndex={-1}
          role="radiogroup"
          aria-label={t.circolo.size}
          aria-describedby={errors.size ? "circolo-size-error" : undefined}
          className="mt-1.5 flex gap-2"
        >
          {SIZE_OPTIONS[line].map((s) => (
            <button key={s} type="button" role="radio" aria-checked={size === s} onClick={() => setSize(s)} className={chip(size === s)}>
              {s}
            </button>
          ))}
        </div>
        {err("size")}
      </div>
      <div>
        <label htmlFor="circolo-number" className="text-xs text-cream/80">
          {t.circolo.number}
        </label>
        <input
          id="circolo-number"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={3}
          value={number}
          onChange={(e) => setNumber(e.target.value.replace(/\D/g, ""))}
          placeholder={t.edition.placeholder}
          aria-invalid={Boolean(errors.number)}
          aria-describedby={errors.number ? "circolo-number-error" : "circolo-number-hint"}
          className={input}
        />
        {err("number") || (
          <p id="circolo-number-hint" className="mt-1.5 text-xs text-cream/70">
            {t.circolo.numberHint}
          </p>
        )}
      </div>
      <Button type="submit" variant="light" size="lg">
        {t.circolo.submit}
      </Button>
      <p className="text-center text-[0.7rem] leading-relaxed text-cream/70">{t.circolo.demo}</p>
    </form>
  );
}
