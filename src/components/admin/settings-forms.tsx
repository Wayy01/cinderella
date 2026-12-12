"use client";

import { TrashIcon } from "@phosphor-icons/react";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { formatPhone } from "@/lib/phone";
import type { BookingRules, ContactInfo, DayHours } from "@/lib/settings";
import { formatDate, formatMinutes, parseMinutes } from "@/lib/time";
import {
  addClosure,
  changePassword,
  deleteClosure,
  saveBookingRules,
  saveContact,
  saveDisplayName,
  saveHours,
} from "@/server/actions/admin";
import { useI18n } from "./i18n";

export function SettingsSection({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-x-10 gap-y-5 border-t py-8 first:border-t-0 first:pt-0 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <div>
        <h2 className="text-base font-medium">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
      </div>
      <div className="min-w-0 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">{children}</div>
    </section>
  );
}

function useSave() {
  const { t } = useI18n();
  const [pending, startTransition] = useTransition();
  const save = (
    action: () => Promise<{ ok: boolean }>,
    messages: { success?: string; error?: string } = {},
  ) =>
    startTransition(async () => {
      const result = await action();
      if (result.ok) toast.success(messages.success ?? t.common.saved);
      else toast.error(messages.error ?? t.common.error);
    });
  return { pending, save };
}

function SaveButton({ pending }: { pending: boolean }) {
  const { t } = useI18n();
  return (
    <Button type="submit" disabled={pending} className="justify-self-start">
      {pending ? t.common.saving : t.common.save}
    </Button>
  );
}

export function HoursForm({ initial }: { initial: DayHours[] }) {
  const { t, intl } = useI18n();
  const [days, setDays] = useState(initial);
  const { pending, save } = useSave();
  // 2024-01-01 is a Monday, which gives localised weekday names in salon order.
  const weekday = (i: number) => formatDate(`2024-01-0${i + 1}`, intl, { weekday: "long" });

  const patch = (index: number, change: Partial<DayHours>) =>
    setDays((current) => current.map((d, i) => (i === index ? { ...d, ...change } : d)));

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (days.some((d) => d.open && d.to <= d.from)) {
      toast.error(t.settings.invalidHours);
      return;
    }
    save(() => saveHours(days));
  };

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <ul className="divide-y">
        {days.map((day, i) => (
          <li key={i} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2.5 first:pt-0">
            <div className="flex w-40 items-center gap-3">
              <Switch id={`day-${i}`} checked={day.open} onCheckedChange={(open) => patch(i, { open })} />
              <Label htmlFor={`day-${i}`} className="capitalize">
                {weekday(i)}
              </Label>
            </div>
            {day.open ? (
              <div className="flex items-center gap-2">
                <Input
                  type="time"
                  step={300}
                  aria-label={`${weekday(i)}: ${t.settings.from}`}
                  value={formatMinutes(day.from)}
                  onChange={(e) => patch(i, { from: parseMinutes(e.target.value) ?? day.from })}
                  className="w-28"
                />
                <span className="text-muted-foreground">-</span>
                <Input
                  type="time"
                  step={300}
                  aria-label={`${weekday(i)}: ${t.settings.to}`}
                  value={formatMinutes(day.to)}
                  onChange={(e) => patch(i, { to: parseMinutes(e.target.value) ?? day.to })}
                  className="w-28"
                />
              </div>
            ) : (
              <p className="py-2 text-sm text-muted-foreground">{t.settings.closed}</p>
            )}
          </li>
        ))}
      </ul>
      <SaveButton pending={pending} />
    </form>
  );
}

export function ClosuresForm({
  closures,
}: {
  closures: { id: number; startDate: string; endDate: string; reason: string }[];
}) {
  const { t, intl } = useI18n();
  const { pending, save } = useSave();
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [reason, setReason] = useState("");
  const fmt = (date: string) => formatDate(date, intl, { day: "numeric", month: "short", year: "numeric" });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const endDate = end || start;
    if (endDate < start) {
      toast.error(t.settings.invalidRange);
      return;
    }
    save(async () => {
      const result = await addClosure({ startDate: start, endDate, reason });
      if (result.ok) {
        setStart("");
        setEnd("");
        setReason("");
      }
      return result;
    });
  };

  return (
    <div className="grid gap-5">
      {closures.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.settings.closuresEmpty}</p>
      ) : (
        <ul className="divide-y">
          {closures.map((closure) => (
            <li key={closure.id} className="flex items-center justify-between gap-4 py-2.5 first:pt-0">
              <div className="min-w-0 text-sm">
                <p className="font-medium tabular-nums">
                  {closure.startDate === closure.endDate
                    ? fmt(closure.startDate)
                    : `${fmt(closure.startDate)} - ${fmt(closure.endDate)}`}
                </p>
                {closure.reason && <p className="truncate text-muted-foreground">{closure.reason}</p>}
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t.common.delete}
                disabled={pending}
                onClick={() => save(() => deleteClosure(closure.id), { success: t.common.deleted })}
              >
                <TrashIcon />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={onSubmit} className="grid gap-4 border-t pt-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="closure-start">{t.settings.closureFrom}</Label>
          <Input
            id="closure-start"
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            required
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="closure-end">{t.settings.closureTo}</Label>
          <Input
            id="closure-end"
            type="date"
            value={end}
            min={start}
            onChange={(e) => setEnd(e.target.value)}
          />
        </div>
        <div className="grid gap-2 sm:col-span-2">
          <Label htmlFor="closure-reason">
            {t.settings.closureReason}{" "}
            <span className="font-normal text-muted-foreground">({t.common.optional})</span>
          </Label>
          <Input
            id="closure-reason"
            value={reason}
            maxLength={80}
            onChange={(e) => setReason(e.target.value)}
            placeholder={t.settings.closureReasonPlaceholder}
          />
        </div>
        <Button type="submit" variant="outline" disabled={pending} className="justify-self-start">
          {t.common.add}
        </Button>
      </form>
    </div>
  );
}

const INTERVALS = [15, 20, 30, 45, 60] as const;
const LEADS = [0, 30, 60, 120, 180, 240, 720, 1440, 2880];

export function BookingRulesForm({ initial }: { initial: BookingRules }) {
  const { t } = useI18n();
  const [rules, setRules] = useState(initial);
  const { pending, save } = useSave();

  const lead = (minutes: number) => {
    if (minutes === 0) return t.settings.minLeadNone;
    if (minutes < 60) return `${minutes} min`;
    const hours = minutes / 60;
    return `${hours} ${hours === 1 ? t.settings.hour : t.settings.hours}`;
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    save(() => saveBookingRules(rules));
  };

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="rule-interval">{t.settings.slotInterval}</Label>
          <Select
            value={String(rules.slotInterval)}
            onValueChange={(v) => setRules({ ...rules, slotInterval: Number(v) })}
          >
            <SelectTrigger id="rule-interval" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {INTERVALS.map((minutes) => (
                <SelectItem key={minutes} value={String(minutes)}>
                  {minutes} min
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="rule-lead">{t.settings.minLead}</Label>
          <Select
            value={String(rules.minLeadMinutes)}
            onValueChange={(v) => setRules({ ...rules, minLeadMinutes: Number(v) })}
          >
            <SelectTrigger id="rule-lead" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[...new Set([...LEADS, rules.minLeadMinutes])]
                .sort((a, b) => a - b)
                .map((minutes) => (
                  <SelectItem key={minutes} value={String(minutes)}>
                    {lead(minutes)}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid content-start gap-2">
          <Label htmlFor="rule-capacity">{t.settings.capacity}</Label>
          <Input
            id="rule-capacity"
            type="number"
            inputMode="numeric"
            min={1}
            max={20}
            value={rules.capacity}
            onChange={(e) => setRules({ ...rules, capacity: Number(e.target.value) })}
            aria-describedby="rule-capacity-hint"
            required
          />
          <p id="rule-capacity-hint" className="text-xs text-muted-foreground">
            {t.settings.capacityHint}
          </p>
        </div>
        <div className="grid content-start gap-2">
          <Label htmlFor="rule-days">{t.settings.maxDays}</Label>
          <Input
            id="rule-days"
            type="number"
            inputMode="numeric"
            min={1}
            max={365}
            value={rules.maxDaysAhead}
            onChange={(e) => setRules({ ...rules, maxDaysAhead: Number(e.target.value) })}
            required
          />
        </div>
      </div>

      <div className="flex items-start justify-between gap-4 rounded-lg border px-3 py-3">
        <div>
          <Label htmlFor="rule-auto">{t.settings.autoConfirm}</Label>
          <p className="mt-1 text-xs text-muted-foreground">{t.settings.autoConfirmHint}</p>
        </div>
        <Switch
          id="rule-auto"
          checked={rules.autoConfirm}
          onCheckedChange={(autoConfirm) => setRules({ ...rules, autoConfirm })}
        />
      </div>
      <SaveButton pending={pending} />
    </form>
  );
}

export function ContactForm({ initial }: { initial: ContactInfo }) {
  const { t } = useI18n();
  const { pending, save } = useSave();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: keyof ContactInfo) => String(form.get(name) ?? "").trim();
    save(
      () =>
        saveContact({
          phone: value("phone"),
          email: value("email"),
          street: value("street"),
          zip: value("zip"),
          city: value("city"),
          province: value("province"),
          instagram: value("instagram"),
          tiktok: value("tiktok"),
        }),
      { error: t.appointments.invalidForm },
    );
  };

  const field = (name: keyof ContactInfo, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div className="grid gap-2">
      <Label htmlFor={`contact-${name}`}>{label}</Label>
      <Input id={`contact-${name}`} name={name} defaultValue={initial[name]} {...props} />
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {field("phone", t.common.phone, {
          type: "tel",
          inputMode: "tel",
          defaultValue: initial.phone ? formatPhone(initial.phone) : "",
        })}
        {field("email", t.common.email, { type: "email" })}
      </div>
      {field("street", t.settings.street, { required: true })}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-[8rem_minmax(0,1fr)_6rem]">
        {field("zip", t.settings.zip, { required: true })}
        {field("city", t.settings.city, { required: true })}
        {field("province", t.settings.province, { maxLength: 4 })}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {field("instagram", t.settings.instagram)}
        {field("tiktok", t.settings.tiktok)}
      </div>
      <SaveButton pending={pending} />
    </form>
  );
}

export function AccountForm({ name }: { name: string }) {
  const { t } = useI18n();
  const { pending, save } = useSave();
  const [passwordPending, startPassword] = useTransition();

  const onName = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("name"));
    save(() => saveDisplayName(value));
  };

  const onPassword = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    startPassword(async () => {
      const result = await changePassword(String(form.get("current")), String(form.get("next")));
      if (result.ok) {
        formElement.reset();
        toast.success(t.settings.passwordChanged);
      } else {
        toast.error(result.error === "wrong_password" ? t.settings.wrongPassword : t.common.error);
      }
    });
  };

  return (
    <div className="grid gap-6">
      <form onSubmit={onName} className="grid gap-4">
        <div className="grid gap-2 sm:max-w-xs">
          <Label htmlFor="account-name">{t.settings.displayName}</Label>
          <Input id="account-name" name="name" defaultValue={name} required minLength={2} maxLength={60} />
        </div>
        <SaveButton pending={pending} />
      </form>

      <form onSubmit={onPassword} className="grid gap-4 border-t pt-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid content-start gap-2">
            <Label htmlFor="account-current">{t.settings.currentPassword}</Label>
            <Input
              id="account-current"
              name="current"
              type="password"
              autoComplete="current-password"
              required
            />
          </div>
          <div className="grid content-start gap-2">
            <Label htmlFor="account-next">{t.settings.newPassword}</Label>
            <Input
              id="account-next"
              name="next"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              aria-describedby="account-next-hint"
            />
            <p id="account-next-hint" className="text-xs text-muted-foreground">
              {t.settings.passwordHint}
            </p>
          </div>
        </div>
        <Button type="submit" variant="outline" disabled={passwordPending} className="justify-self-start">
          {t.settings.changePassword}
        </Button>
      </form>
    </div>
  );
}
