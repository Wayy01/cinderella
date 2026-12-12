"use client";

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CheckIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore, useTransition, type FormEvent } from "react";
import { formatPhone } from "@/lib/phone";
import type { BookingRules, DayHours } from "@/lib/settings";
import { isBookableDay } from "@/lib/slots";
import {
  addDays,
  addMonths,
  daysInMonth,
  formatDate,
  formatDuration,
  formatMinutes,
  formatPrice,
  salonNow,
  startOfMonth,
  weekdayIndex,
} from "@/lib/time";
import { fetchSlots, submitBooking } from "@/server/actions/public";
import type { CatalogCategory, CatalogService } from "@/server/catalog";
import { buttonClass } from "./button-link";

type Props = {
  catalog: CatalogCategory[];
  hours: DayHours[];
  rules: BookingRules;
  closures: { startDate: string; endDate: string }[];
  address: string;
  phone: string;
};

type Step = 1 | 2 | 3;

const STEPS: { id: Step; label: string }[] = [
  { id: 1, label: "Servizio" },
  { id: 2, label: "Data e ora" },
  { id: 3, label: "I tuoi dati" },
];

const WEEKDAY_LETTERS = ["L", "M", "M", "G", "V", "S", "D"];

const ERRORS = {
  invalid: "Controlla i dati inseriti e riprova.",
  phone: "Inserisci un numero di telefono valido.",
  slot_taken: "L'orario scelto non è più disponibile. Scegline un altro.",
  service_unavailable: "Questo servizio non è più prenotabile online. Scegline un altro.",
  too_many: "Hai già più appuntamenti in programma. Contattaci per aggiungerne un altro.",
  rate_limited: "Troppe richieste in poco tempo. Riprova più tardi oppure contattaci.",
  server: "Qualcosa non ha funzionato. Riprova tra qualche istante.",
};

const priceLabel = (s: CatalogService) =>
  s.priceCents === null ? null : `${s.priceFrom ? "da " : ""}${formatPrice(s.priceCents)}`;

const subscribeNever = () => () => {};

const longDate = (date: string) =>
  formatDate(date, "it-IT", { weekday: "long", day: "numeric", month: "long" });

export function BookingFlow({ catalog, hours, rules, closures, address, phone }: Props) {
  const services = catalog.flatMap((c) => c.services);

  // The clock and the URL are read on the client only, so the prerendered page never bakes in a stale "today".
  const today = useSyncExternalStore(
    subscribeNever,
    () => salonNow().date,
    () => null,
  );
  const linkedSlug = useSyncExternalStore(
    subscribeNever,
    () => new URLSearchParams(window.location.search).get("servizio"),
    () => null,
  );
  const linkedService = services.find((s) => s.slug === linkedSlug) ?? null;

  const [chosenStep, setStep] = useState<Step | null>(null);
  const [chosenServiceId, setServiceId] = useState<number | null>(null);
  const [chosenMonth, setMonth] = useState<string | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [slots, setSlots] = useState<number[] | null>(null);
  const [slot, setSlot] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    phone?: string;
  }>({});
  const [done, setDone] = useState<"confirmed" | "pending" | null>(null);
  const [loadingSlots, startSlots] = useTransition();
  const [submitting, startSubmit] = useTransition();
  const request = useRef(0);
  const top = useRef<HTMLDivElement>(null);

  // A "Prenota" link from the services page arrives with its service already picked.
  const serviceId = chosenServiceId ?? linkedService?.id ?? null;
  const step: Step = chosenStep ?? (linkedService ? 2 : 1);
  const month = chosenMonth ?? (today && startOfMonth(today));
  const service = services.find((s) => s.id === serviceId) ?? null;

  const goTo = (next: Step) => {
    setStep(next);
    setNotice(null);
    top.current?.scrollIntoView({ block: "start" });
  };

  const loadSlots = (forService: number, forDate: string) => {
    const id = ++request.current;
    setSlots(null);
    startSlots(async () => {
      const result = await fetchSlots(forService, forDate).catch(() => ({ ok: false }) as const);
      if (id !== request.current) return;
      setSlots(result.ok ? result.slots : []);
      if (!result.ok) setNotice(ERRORS.server);
    });
  };

  const chooseService = (id: number) => {
    setServiceId(id);
    setSlot(null);
    if (date) loadSlots(id, date);
    goTo(2);
  };

  const chooseDate = (next: string) => {
    setDate(next);
    setSlot(null);
    setNotice(null);
    loadSlots(serviceId!, next);
  };

  const chooseSlot = (value: number) => {
    setSlot(value);
    goTo(3);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const tel = String(form.get("phone") ?? "").trim();

    const errors: typeof fieldErrors = {};
    if (name.length < 2) errors.name = "Inserisci nome e cognome.";
    if (tel.replace(/\D/g, "").length < 8) errors.phone = "Inserisci un numero di telefono valido.";
    setFieldErrors(errors);
    if (errors.name || errors.phone) return;

    setNotice(null);
    startSubmit(async () => {
      const result = await submitBooking({
        serviceId: serviceId!,
        date: date!,
        startMin: slot!,
        name,
        phone: tel,
        note: String(form.get("note") ?? ""),
        website: String(form.get("website") ?? ""),
      });

      if (result.ok) {
        setDone(result.status);
        top.current?.scrollIntoView({ block: "start" });
        return;
      }
      if (result.error === "phone") {
        setFieldErrors({ phone: ERRORS.phone });
        return;
      }
      setNotice(ERRORS[result.error]);
      if (result.error === "slot_taken") {
        setSlot(null);
        setStep(2);
        loadSlots(serviceId!, date!);
      }
      if (result.error === "service_unavailable") setStep(1);
    });
  };

  if (done && service && date && slot !== null) {
    return (
      <div ref={top} className="scroll-mt-28 animate-fade">
        <div className="mx-auto max-w-2xl text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-ink text-paper">
            <CheckIcon size={28} />
          </span>
          <h2 className="display-lg mt-8">
            {done === "confirmed" ? "Appuntamento confermato" : "Richiesta ricevuta"}
          </h2>
          <p className="lead mt-5">
            {done === "confirmed"
              ? "Ti aspettiamo in salone. Il tuo momento di relax è prenotato."
              : "Abbiamo ricevuto la tua richiesta. Ti contatteremo al più presto per confermare l'appuntamento."}
          </p>

          <dl className="mt-10 grid gap-x-10 gap-y-6 border-y border-line py-8 text-left sm:grid-cols-3">
            <div>
              <dt className="field-label">Servizio</dt>
              <dd className="font-display mt-2 text-[1.45rem] leading-snug">{service.name}</dd>
            </div>
            <div>
              <dt className="field-label">Quando</dt>
              <dd className="font-display mt-2 text-[1.45rem] leading-snug first-letter:uppercase">
                {longDate(date)}, {formatMinutes(slot)}
              </dd>
            </div>
            <div>
              <dt className="field-label">Dove</dt>
              <dd className="mt-2 text-[1.0625rem] text-stone">{address}</dd>
            </div>
          </dl>

          <p className="mt-8 text-[1.0625rem] text-stone">
            Devi spostare o annullare l&apos;appuntamento?{" "}
            {phone ? (
              <>
                Chiamaci al{" "}
                <a href={`tel:${phone}`} className="link-line text-ink">
                  {formatPhone(phone)}
                </a>
                .
              </>
            ) : (
              <>
                <Link href="/contatti" className="link-line text-ink">
                  Contattaci
                </Link>{" "}
                e troveremo insieme un altro momento.
              </>
            )}
          </p>
          <Link href="/" className={`${buttonClass("outline")} mt-10`}>
            Torna alla home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div ref={top} className="scroll-mt-28">
      <ol className="flex gap-6 border-b border-line sm:gap-10">
        {STEPS.map((s) => {
          const reachable =
            s.id < step || (s.id === 2 && serviceId !== null) || (s.id === 3 && slot !== null);
          return (
            <li key={s.id}>
              <button
                type="button"
                disabled={!reachable && s.id !== step}
                onClick={() => goTo(s.id)}
                aria-current={s.id === step ? "step" : undefined}
                className={`-mb-px flex items-baseline gap-2 border-b pb-4 text-[0.8rem] font-medium tracking-[0.16em] whitespace-nowrap uppercase transition-colors duration-300 ${
                  s.id === step
                    ? "border-ink text-ink"
                    : "border-transparent text-stone enabled:hover:text-ink disabled:opacity-60"
                }`}
              >
                <span className="font-display text-xl tracking-normal italic">{s.id}</span>
                <span className={s.id === step ? "" : "hidden sm:inline"}>{s.label}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-12 lg:gap-0">
        <div className="min-w-0 lg:col-span-7">
          {notice && (
            <p role="alert" className="mb-8 border-l-2 border-error bg-error/5 px-5 py-4 text-error">
              {notice}
            </p>
          )}

          {step === 1 && (
            <div className="animate-fade space-y-12">
              {catalog.map((category) => (
                <section key={category.id} aria-labelledby={`cat-${category.id}`}>
                  <h2 id={`cat-${category.id}`} className="font-display text-[2rem] leading-tight italic">
                    {category.name}
                  </h2>
                  <ul className="mt-5">
                    {category.services.map((s) => {
                      const selected = s.id === serviceId;
                      return (
                        <li key={s.id}>
                          <button
                            type="button"
                            onClick={() => chooseService(s.id)}
                            aria-pressed={selected}
                            className="group flex w-full items-start justify-between gap-5 border-t border-line py-6 text-left"
                          >
                            <span className="min-w-0">
                              <span
                                className={`font-display block text-[1.6rem] leading-snug transition-[color,translate] duration-500 ease-soft group-hover:translate-x-1.5 group-hover:text-bronze ${
                                  selected ? "text-bronze" : ""
                                }`}
                              >
                                {s.name}
                              </span>
                              <span className="mt-2 block text-[1.0625rem] leading-relaxed text-stone">
                                {s.description}
                              </span>
                            </span>
                            <span className="flex shrink-0 flex-col items-end gap-1 pt-2 text-base whitespace-nowrap text-ink tabular-nums">
                              <span>{formatDuration(s.durationMin)}</span>
                              {priceLabel(s) && <span className="text-bronze">{priceLabel(s)}</span>}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          )}

          {step === 2 && service && today && month && (
            <div className="animate-fade grid gap-10 md:grid-cols-2 md:gap-12">
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-[1.75rem] leading-tight first-letter:uppercase">
                    {formatDate(month, "it-IT", {
                      month: "long",
                      year: "numeric",
                    })}
                  </h2>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      aria-label="Mese precedente"
                      disabled={month <= startOfMonth(today)}
                      onClick={() => setMonth(addMonths(month, -1))}
                      className="flex size-10 items-center justify-center rounded-full text-ink transition-colors enabled:hover:bg-sand disabled:opacity-25"
                    >
                      <CaretLeftIcon size={18} />
                    </button>
                    <button
                      type="button"
                      aria-label="Mese successivo"
                      disabled={month >= startOfMonth(addDays(today, rules.maxDaysAhead))}
                      onClick={() => setMonth(addMonths(month, 1))}
                      className="flex size-10 items-center justify-center rounded-full text-ink transition-colors enabled:hover:bg-sand disabled:opacity-25"
                    >
                      <CaretRightIcon size={18} />
                    </button>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-7 gap-y-1 text-center">
                  {WEEKDAY_LETTERS.map((letter, i) => (
                    <span
                      key={i}
                      aria-hidden
                      className="pb-2 text-[0.8rem] font-medium tracking-[0.14em] text-stone"
                    >
                      {letter}
                    </span>
                  ))}
                  {Array.from({ length: weekdayIndex(month) }, (_, i) => (
                    <span key={`blank-${i}`} />
                  ))}
                  {Array.from({ length: daysInMonth(month) }, (_, i) => {
                    const day = addDays(month, i);
                    const available = isBookableDay({
                      date: day,
                      hours,
                      closures,
                      rules,
                    });
                    const selected = day === date;
                    return (
                      <button
                        key={day}
                        type="button"
                        disabled={!available}
                        aria-pressed={selected}
                        aria-label={longDate(day)}
                        onClick={() => chooseDate(day)}
                        className={`mx-auto flex aspect-square w-full max-w-12 items-center justify-center rounded-full text-[1.0625rem] tabular-nums transition-colors duration-300 ${
                          selected
                            ? "bg-ink text-paper"
                            : available
                              ? `text-ink hover:bg-linen ${day === today ? "ring-1 ring-ink/30 ring-inset" : ""}`
                              : "text-ink/25"
                        }`}
                      >
                        {i + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div aria-live="polite">
                <h2 className="font-display text-[1.75rem] leading-tight first-letter:uppercase">
                  {date ? longDate(date) : "Scegli un giorno"}
                </h2>

                {!date && (
                  <p className="mt-5 text-[1.0625rem] text-stone">
                    Seleziona una data dal calendario per vedere gli orari disponibili.
                  </p>
                )}

                {date && (slots === null || loadingSlots) && (
                  <div className="mt-5 grid grid-cols-3 gap-2.5" aria-label="Caricamento degli orari">
                    {Array.from({ length: 9 }, (_, i) => (
                      <span key={i} className="h-13 animate-pulse rounded-full bg-linen/70" />
                    ))}
                  </div>
                )}

                {date && slots !== null && !loadingSlots && slots.length === 0 && (
                  <p className="mt-5 text-[1.0625rem] text-stone">
                    Nessun orario disponibile in questo giorno. Prova con un&apos;altra data.
                  </p>
                )}

                {date && slots !== null && !loadingSlots && slots.length > 0 && (
                  <div className="mt-5 space-y-6">
                    {[
                      {
                        label: "Mattina",
                        items: slots.filter((s) => s < 13 * 60),
                      },
                      {
                        label: "Pomeriggio",
                        items: slots.filter((s) => s >= 13 * 60),
                      },
                    ]
                      .filter((group) => group.items.length > 0)
                      .map((group) => (
                        <div key={group.label}>
                          <h3 className="text-[0.8rem] font-medium tracking-[0.18em] text-stone uppercase !font-sans">
                            {group.label}
                          </h3>
                          <div className="mt-3 grid grid-cols-3 gap-2.5">
                            {group.items.map((value) => (
                              <button
                                key={value}
                                type="button"
                                onClick={() => chooseSlot(value)}
                                aria-pressed={value === slot}
                                className={`h-13 rounded-full border text-[1.0625rem] tabular-nums transition-[background-color,border-color,color,transform] duration-300 active:scale-[0.97] ${
                                  value === slot
                                    ? "border-ink bg-ink text-paper"
                                    : "border-ink/20 text-ink hover:border-ink hover:bg-ink hover:text-paper"
                                }`}
                              >
                                {formatMinutes(value)}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 3 && service && date && slot !== null && (
            <form onSubmit={onSubmit} noValidate className="animate-fade max-w-xl space-y-8">
              <div>
                <label htmlFor="booking-name" className="field-label">
                  Nome e cognome
                </label>
                <input
                  id="booking-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? "booking-name-error" : undefined}
                  className="mt-2 block h-14 w-full border-b border-ink/40 bg-transparent text-xl text-ink outline-none transition-colors placeholder:text-stone/60 focus:border-ink aria-[invalid=true]:border-error"
                />
                {fieldErrors.name && (
                  <p id="booking-name-error" className="mt-2 text-base text-error">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="booking-phone" className="field-label">
                  Telefono
                </label>
                <input
                  id="booking-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  aria-invalid={Boolean(fieldErrors.phone)}
                  aria-describedby={fieldErrors.phone ? "booking-phone-error" : "booking-phone-help"}
                  className="mt-2 block h-14 w-full border-b border-ink/40 bg-transparent text-xl text-ink outline-none transition-colors focus:border-ink aria-[invalid=true]:border-error"
                />
                {fieldErrors.phone ? (
                  <p id="booking-phone-error" className="mt-2 text-base text-error">
                    {fieldErrors.phone}
                  </p>
                ) : (
                  <p id="booking-phone-help" className="mt-2 text-base text-stone">
                    Lo usiamo solo per comunicazioni sul tuo appuntamento.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="booking-note" className="field-label">
                  Note{" "}
                  <span className="font-normal tracking-normal text-stone normal-case">(facoltative)</span>
                </label>
                <textarea
                  id="booking-note"
                  name="note"
                  rows={3}
                  maxLength={500}
                  className="mt-2 block w-full resize-none border-b border-ink/40 bg-transparent py-3 text-xl text-ink outline-none transition-colors focus:border-ink"
                />
              </div>

              <div aria-hidden className="absolute -left-[9999px]">
                <label htmlFor="booking-website">Sito web</label>
                <input id="booking-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
              </div>

              <div className="flex flex-col gap-5 pt-2 sm:flex-row sm:items-center">
                <button
                  type="submit"
                  disabled={submitting}
                  className={`${buttonClass("solid")} disabled:opacity-60`}
                >
                  {submitting ? "Invio in corso" : "Conferma prenotazione"}
                  <ArrowRightIcon
                    size={16}
                    className="transition-transform duration-500 ease-soft group-hover:translate-x-1"
                    aria-hidden
                  />
                </button>
                <p className="text-base leading-relaxed text-stone">
                  Confermando accetti l&apos;
                  <Link href="/privacy" className="link-line text-ink">
                    informativa sulla privacy
                  </Link>
                  .
                </p>
              </div>
            </form>
          )}

          {step > 1 && (
            <button
              type="button"
              onClick={() => goTo((step - 1) as Step)}
              className="mt-12 inline-flex items-center gap-2 text-[0.8rem] font-medium tracking-[0.16em] text-stone uppercase transition-colors hover:text-ink"
            >
              <ArrowLeftIcon size={14} aria-hidden />
              Indietro
            </button>
          )}
        </div>

        <aside className="lg:col-span-4 lg:col-start-9">
          <div className="bg-sand p-7 lg:sticky lg:top-28 lg:p-9">
            <h2 className="eyebrow !font-sans">Il tuo appuntamento</h2>
            <dl className="mt-7 space-y-6">
              <div>
                <dt className="field-label">Servizio</dt>
                <dd className="font-display mt-2 text-[1.45rem] leading-snug">
                  {service ? service.name : <span className="text-stone italic">Da scegliere</span>}
                </dd>
                {service && (
                  <dd className="mt-1 text-base text-stone tabular-nums">
                    {[formatDuration(service.durationMin), priceLabel(service)].filter(Boolean).join(", ")}
                  </dd>
                )}
              </div>
              <div>
                <dt className="field-label">Data e ora</dt>
                <dd className="font-display mt-2 text-[1.45rem] leading-snug first-letter:uppercase">
                  {date ? (
                    <>
                      {longDate(date)}
                      {slot !== null && `, ${formatMinutes(slot)}`}
                    </>
                  ) : (
                    <span className="text-stone italic">Da scegliere</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="field-label">Dove</dt>
                <dd className="mt-2 text-[1.0625rem] leading-relaxed">{address}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
