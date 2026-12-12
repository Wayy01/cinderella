"use client";

import {
  CalendarBlankIcon,
  ChatCircleTextIcon,
  PencilSimpleIcon,
  PhoneIcon,
  TrashIcon,
  UserIcon,
  WhatsappLogoIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { createContext, use, useEffect, useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import type { AppointmentStatus } from "@/db/schema";
import { formatPhone, whatsappUrl } from "@/lib/phone";
import { formatDate, formatDuration, formatMinutes, formatPrice, salonNow } from "@/lib/time";
import {
  deleteAppointment,
  fetchAppointment,
  saveInternalNote,
  setAppointmentStatus,
} from "@/server/actions/admin";
import type { AdminCategory, AppointmentRow } from "@/server/admin-data";
import { AppointmentForm, type AppointmentDraft } from "./appointment-form";
import { useI18n } from "./i18n";
import { StatusBadge } from "./status";

type NewPrefill = Partial<Pick<AppointmentDraft, "date" | "startMin" | "client">>;

type AppointmentUI = {
  openNew: (prefill?: NewPrefill) => void;
  openDetail: (id: number) => void;
};

const AppointmentUIContext = createContext<AppointmentUI | null>(null);

export function useAppointmentUI(): AppointmentUI {
  return use(AppointmentUIContext)!;
}

/** Owns the "new / edit appointment" dialog and the detail sheet so any screen can open them. */
export function AppointmentUIProvider({
  catalog,
  children,
}: {
  catalog: AdminCategory[];
  children: ReactNode;
}) {
  const [draft, setDraft] = useState<AppointmentDraft | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [detail, setDetail] = useState<AppointmentRow | null>(null);

  const openNew = (prefill: NewPrefill = {}) =>
    setDraft({
      date: prefill.date ?? salonNow().date,
      startMin: prefill.startMin ?? 10 * 60,
      client: prefill.client,
    });

  const openDetail = (id: number) => {
    setDetail(null);
    setDetailId(id);
  };

  useEffect(() => {
    if (detailId === null) return;
    let cancelled = false;
    fetchAppointment(detailId).then((row) => {
      if (cancelled) return;
      if (row) setDetail(row);
      else setDetailId(null);
    });
    return () => {
      cancelled = true;
    };
  }, [detailId]);

  const edit = (row: AppointmentRow) =>
    setDraft({
      id: row.id,
      client: row.client,
      serviceId: row.serviceId,
      date: row.date,
      startMin: row.startMin,
      durationMin: row.endMin - row.startMin,
      status: row.status,
      internalNote: row.internalNote,
    });

  return (
    <AppointmentUIContext value={{ openNew, openDetail }}>
      {children}

      <Sheet open={detailId !== null} onOpenChange={(open) => !open && setDetailId(null)}>
        <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-md">
          {detail ? (
            <AppointmentDetail
              key={detail.id}
              row={detail}
              onChange={setDetail}
              onEdit={() => edit(detail)}
              onClose={() => setDetailId(null)}
            />
          ) : (
            <div className="space-y-4 p-6">
              <SheetTitle className="sr-only">…</SheetTitle>
              <SheetDescription className="sr-only">…</SheetDescription>
              <Skeleton className="h-7 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="mt-6 h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          )}
        </SheetContent>
      </Sheet>

      {draft && (
        <AppointmentForm
          key={draft.id ?? "new"}
          draft={draft}
          catalog={catalog}
          onClose={() => setDraft(null)}
          onSaved={(row) => {
            setDraft(null);
            if (detailId === row.id) setDetail(row);
          }}
        />
      )}
    </AppointmentUIContext>
  );
}

function AppointmentDetail({
  row,
  onChange,
  onEdit,
  onClose,
}: {
  row: AppointmentRow;
  onChange: (row: AppointmentRow) => void;
  onEdit: () => void;
  onClose: () => void;
}) {
  const { t, intl } = useI18n();
  const [note, setNote] = useState(row.internalNote);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, startTransition] = useTransition();
  const bookedUnderOtherName =
    row.bookedName !== null && row.bookedName.trim().toLowerCase() !== row.client.name.trim().toLowerCase();

  const changeStatus = (status: AppointmentStatus) =>
    startTransition(async () => {
      const result = await setAppointmentStatus(row.id, status);
      if (result.ok) onChange(result.appointment);
      else toast.error(result.error === "conflict" ? t.appointments.restoreConflict : t.common.error);
    });

  const saveNote = () =>
    startTransition(async () => {
      const result = await saveInternalNote(row.id, note);
      if (result.ok) {
        onChange({ ...row, internalNote: note.trim() });
        toast.success(t.common.saved);
      } else toast.error(t.common.error);
    });

  const remove = () =>
    startTransition(async () => {
      const result = await deleteAppointment(row.id);
      if (result.ok) {
        toast.success(t.common.deleted);
        onClose();
      } else toast.error(t.common.error);
    });

  return (
    <>
      <SheetHeader className="border-b p-6 pr-14">
        <SheetTitle className="text-lg">{row.client.name}</SheetTitle>
        <SheetDescription className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <StatusBadge status={row.status} t={t} />
          <span>{t.source[row.source]}</span>
        </SheetDescription>
        {bookedUnderOtherName && (
          <p className="mt-1 text-sm text-amber-800">
            {t.appointments.bookedAs} <span className="font-medium">{row.bookedName}</span>
          </p>
        )}
      </SheetHeader>

      <div className="grid gap-6 p-6">
        <dl className="grid gap-4 text-sm">
          <div className="flex gap-3">
            <CalendarBlankIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div>
              <dt className="sr-only">{t.appointments.when}</dt>
              <dd className="font-medium first-letter:uppercase">
                {formatDate(row.date, intl, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </dd>
              <dd className="text-muted-foreground tabular-nums">
                {formatMinutes(row.startMin)} - {formatMinutes(row.endMin)} (
                {formatDuration(row.endMin - row.startMin)})
              </dd>
            </div>
          </div>
          <div className="flex gap-3">
            <UserIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div>
              <dt className="sr-only">{t.appointments.service}</dt>
              <dd className="font-medium">{row.serviceName}</dd>
              {row.priceCents !== null && (
                <dd className="text-muted-foreground tabular-nums">{formatPrice(row.priceCents, intl)}</dd>
              )}
            </div>
          </div>
          {row.customerNote && (
            <div className="flex gap-3">
              <ChatCircleTextIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div>
                <dt className="text-muted-foreground">{t.appointments.customerNote}</dt>
                <dd className="mt-0.5 whitespace-pre-line">{row.customerNote}</dd>
              </div>
            </div>
          )}
        </dl>

        <div className="grid grid-cols-3 gap-2">
          <Button asChild variant="outline">
            <a href={`tel:${row.client.phone}`}>
              <PhoneIcon data-icon="inline-start" />
              {t.common.call}
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href={whatsappUrl(row.client.phone)} target="_blank" rel="noreferrer">
              <WhatsappLogoIcon data-icon="inline-start" />
              {t.common.whatsapp}
            </a>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/admin/clienti/${row.client.id}`} onClick={onClose}>
              {t.appointments.openClient}
            </Link>
          </Button>
          <p className="col-span-3 text-sm text-muted-foreground tabular-nums">
            {formatPhone(row.client.phone)}
          </p>
        </div>

        <div className="grid gap-2 border-t pt-6">
          {row.status === "pending" && (
            <Button size="lg" disabled={pending} onClick={() => changeStatus("confirmed")}>
              {t.appointments.markConfirmed}
            </Button>
          )}
          {row.status === "confirmed" && (
            <>
              <Button size="lg" disabled={pending} onClick={() => changeStatus("completed")}>
                {t.appointments.markCompleted}
              </Button>
              <Button variant="outline" disabled={pending} onClick={() => changeStatus("no_show")}>
                {t.appointments.markNoShow}
              </Button>
            </>
          )}
          {(row.status === "pending" || row.status === "confirmed") && (
            <Button variant="outline" disabled={pending} onClick={() => changeStatus("cancelled")}>
              {t.appointments.markCancelled}
            </Button>
          )}
          {(row.status === "completed" || row.status === "cancelled" || row.status === "no_show") && (
            <Button variant="outline" disabled={pending} onClick={() => changeStatus("confirmed")}>
              {t.appointments.restore}
            </Button>
          )}
        </div>

        <div className="grid gap-2 border-t pt-6">
          <Label htmlFor="detail-note">{t.appointments.internalNote}</Label>
          <Textarea
            id="detail-note"
            rows={3}
            maxLength={1000}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t.appointments.internalNotePlaceholder}
          />
          {note.trim() !== row.internalNote && (
            <Button variant="secondary" disabled={pending} onClick={saveNote} className="justify-self-start">
              {t.common.save}
            </Button>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t pt-6">
          <p className="text-xs text-muted-foreground tabular-nums">
            {t.appointments.createdAt}{" "}
            {formatDate(row.createdAt.slice(0, 10), intl, {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
            , {row.createdAt.slice(11)}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onEdit}>
              <PencilSimpleIcon data-icon="inline-start" />
              {t.common.edit}
            </Button>
            <Button
              variant="destructive"
              size="icon"
              aria-label={t.common.delete}
              onClick={() => setConfirmDelete(true)}
            >
              <TrashIcon />
            </Button>
          </div>
        </div>
      </div>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.appointments.deleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>{t.appointments.deleteText}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.common.cancel}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={remove}>
              {t.common.delete}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
