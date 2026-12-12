"use client";

import { WarningIcon, XIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { AppointmentStatus } from "@/db/schema";
import { formatPhone } from "@/lib/phone";
import { formatMinutes, parseMinutes } from "@/lib/time";
import { findClients, saveAppointment } from "@/server/actions/admin";
import type { AdminCategory, AppointmentRow } from "@/server/admin-data";
import { useI18n } from "./i18n";
import { STATUSES } from "./status";

export type AppointmentDraft = {
  id?: number;
  client?: { id: number; name: string; phone: string };
  serviceId?: number | null;
  date: string;
  startMin: number;
  durationMin?: number;
  status?: AppointmentStatus;
  internalNote?: string;
};

type Suggestion = { id: number; name: string; phone: string };

export function AppointmentForm({
  draft,
  catalog,
  onClose,
  onSaved,
}: {
  draft: AppointmentDraft;
  catalog: AdminCategory[];
  onClose: () => void;
  onSaved: (appointment: AppointmentRow) => void;
}) {
  const { t } = useI18n();
  const editing = draft.id !== undefined;
  const allServices = catalog.flatMap((c) => c.services);

  const [client, setClient] = useState(draft.client ?? null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [serviceId, setServiceId] = useState<number | null>(draft.serviceId ?? null);
  const [date, setDate] = useState(draft.date);
  const [time, setTime] = useState(formatMinutes(draft.startMin));
  const [duration, setDuration] = useState(String(draft.durationMin ?? ""));
  const [status, setStatus] = useState<AppointmentStatus>(draft.status ?? "confirmed");
  const [note, setNote] = useState(draft.internalNote ?? "");
  const [error, setError] = useState<"invalid" | "phone" | "conflict" | null>(null);
  const [pending, startTransition] = useTransition();
  const lookup = useRef(0);

  // Suggest existing clients while typing a name, so repeat visitors aren't duplicated.
  const searching = !client && name.trim().length >= 2;
  useEffect(() => {
    if (!searching) return;
    const current = ++lookup.current;
    const timer = setTimeout(async () => {
      const found = await findClients(name);
      if (current === lookup.current) setSuggestions(found);
    }, 250);
    return () => clearTimeout(timer);
  }, [name, searching]);

  const pickService = (value: string) => {
    const next = Number(value);
    setServiceId(next);
    const service = allServices.find((s) => s.id === next);
    if (service) setDuration(String(service.durationMin));
  };

  const submit = (force: boolean) => {
    const startMin = parseMinutes(time);
    const durationMin = Number(duration);
    if (
      serviceId === null ||
      startMin === null ||
      !date ||
      !Number.isInteger(durationMin) ||
      durationMin < 5
    ) {
      setError("invalid");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await saveAppointment({
        id: draft.id,
        clientId: client?.id,
        name,
        phone,
        serviceId,
        date,
        startMin,
        durationMin,
        status,
        internalNote: note,
        force,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      toast.success(editing ? t.appointments.updated : t.appointments.created);
      onSaved(result.appointment);
    });
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    submit(false);
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{editing ? t.appointments.editTitle : t.appointments.new}</DialogTitle>
          <DialogDescription className="sr-only">{t.appointments.detailTitle}</DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="grid gap-4">
          {client ? (
            <div className="grid gap-2">
              <Label>{t.appointments.client}</Label>
              <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/50 px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{client.name}</p>
                  <p className="text-sm text-muted-foreground tabular-nums">{formatPhone(client.phone)}</p>
                </div>
                {!editing && !draft.client && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t.common.cancel}
                    onClick={() => setClient(null)}
                  >
                    <XIcon />
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="relative grid gap-2">
                <Label htmlFor="appt-name">{t.appointments.client}</Label>
                <Input
                  id="appt-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.appointments.clientNamePlaceholder}
                  autoComplete="off"
                  required
                />
                {searching && suggestions.length > 0 && (
                  <ul className="absolute top-full right-0 left-0 z-10 mt-1 overflow-hidden rounded-lg border bg-popover py-1 shadow-md sm:right-auto sm:w-72">
                    <li className="px-3 py-1 text-xs font-medium text-muted-foreground">
                      {t.appointments.existingClient}
                    </li>
                    {suggestions.map((s) => (
                      <li key={s.id}>
                        <button
                          type="button"
                          onClick={() => setClient(s)}
                          className="flex w-full items-baseline justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-muted"
                        >
                          <span className="truncate font-medium">{s.name}</span>
                          <span className="shrink-0 text-muted-foreground tabular-nums">
                            {formatPhone(s.phone)}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="appt-phone">{t.common.phone}</Label>
                <Input
                  id="appt-phone"
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="off"
                  required
                  aria-invalid={error === "phone"}
                />
              </div>
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="appt-service">{t.appointments.service}</Label>
            <Select value={serviceId === null ? "" : String(serviceId)} onValueChange={pickService}>
              <SelectTrigger id="appt-service" className="w-full">
                <SelectValue placeholder={t.appointments.service} />
              </SelectTrigger>
              <SelectContent>
                {catalog
                  .filter((c) => c.services.length > 0)
                  .map((category) => (
                    <SelectGroup key={category.id}>
                      <SelectLabel>{category.name}</SelectLabel>
                      {category.services.map((s) => (
                        <SelectItem key={s.id} value={String(s.id)}>
                          {s.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="col-span-2 grid gap-2 sm:col-span-1">
              <Label htmlFor="appt-date">{t.common.date}</Label>
              <Input
                id="appt-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="appt-time">{t.common.time}</Label>
              <Input
                id="appt-time"
                type="time"
                step={300}
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="appt-duration">{t.appointments.duration}</Label>
              <Input
                id="appt-duration"
                type="number"
                inputMode="numeric"
                min={5}
                max={720}
                step={5}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="appt-status">{t.common.status}</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as AppointmentStatus)}>
              <SelectTrigger id="appt-status" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {t.status[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="appt-note">
              {t.appointments.internalNote}{" "}
              <span className="font-normal text-muted-foreground">({t.common.optional})</span>
            </Label>
            <Textarea
              id="appt-note"
              rows={2}
              maxLength={1000}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.appointments.internalNotePlaceholder}
            />
          </div>

          {error === "conflict" && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg bg-amber-50 px-3 py-2.5 text-sm text-amber-900"
            >
              <WarningIcon className="mt-0.5 size-4 shrink-0" />
              <p>{t.appointments.conflict}</p>
            </div>
          )}
          {(error === "invalid" || error === "phone") && (
            <p role="alert" className="text-sm text-destructive">
              {error === "phone" ? t.appointments.invalidPhone : t.appointments.invalidForm}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {t.common.cancel}
            </Button>
            {error === "conflict" ? (
              <Button type="button" disabled={pending} onClick={() => submit(true)}>
                {pending ? t.common.saving : t.appointments.saveAnyway}
              </Button>
            ) : (
              <Button type="submit" disabled={pending}>
                {pending ? t.common.saving : t.common.save}
              </Button>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
