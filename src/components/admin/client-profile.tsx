"use client";

import {
  CalendarPlusIcon,
  PencilSimpleIcon,
  PhoneIcon,
  TrashIcon,
  WhatsappLogoIcon,
} from "@phosphor-icons/react";
import { useState, useTransition } from "react";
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { whatsappUrl } from "@/lib/phone";
import { deleteClient, saveClientNotes } from "@/server/actions/admin";
import { useAppointmentUI } from "./appointment-ui";
import { ClientDialog } from "./client-dialog";
import { useI18n } from "./i18n";

type ClientValues = { id: number; name: string; phone: string; email: string; notes: string };

export function ClientActions({ client }: { client: ClientValues }) {
  const { t } = useI18n();
  const { openNew } = useAppointmentUI();
  const [pending, startTransition] = useTransition();

  return (
    <>
      <Button onClick={() => openNew({ client })}>
        <CalendarPlusIcon data-icon="inline-start" />
        {t.clients.book}
      </Button>
      <Button asChild variant="outline">
        <a href={`tel:${client.phone}`}>
          <PhoneIcon data-icon="inline-start" />
          {t.common.call}
        </a>
      </Button>
      <Button asChild variant="outline">
        <a href={whatsappUrl(client.phone)} target="_blank" rel="noreferrer">
          <WhatsappLogoIcon data-icon="inline-start" />
          {t.common.whatsapp}
        </a>
      </Button>
      <ClientDialog client={client}>
        <Button variant="outline" size="icon" aria-label={t.common.edit}>
          <PencilSimpleIcon />
        </Button>
      </ClientDialog>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="destructive" size="icon" aria-label={t.common.delete}>
            <TrashIcon />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.clients.deleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>{t.clients.deleteText}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.common.cancel}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={pending}
              onClick={() => startTransition(() => deleteClient(client.id))}
            >
              {t.common.delete}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export function ClientNotes({ clientId, initial }: { clientId: number; initial: string }) {
  const { t } = useI18n();
  const [saved, setSaved] = useState(initial);
  const [value, setValue] = useState(initial);
  const [pending, startTransition] = useTransition();

  const save = () =>
    startTransition(async () => {
      const result = await saveClientNotes(clientId, value);
      if (result.ok) {
        setSaved(value.trim());
        toast.success(t.common.saved);
      } else toast.error(t.common.error);
    });

  return (
    <div className="grid gap-3">
      <Textarea
        rows={6}
        maxLength={4000}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={t.clients.notesPlaceholder}
        aria-label={t.common.notes}
      />
      {value.trim() !== saved && (
        <Button disabled={pending} onClick={save} className="justify-self-start">
          {pending ? t.common.saving : t.common.save}
        </Button>
      )}
    </div>
  );
}
