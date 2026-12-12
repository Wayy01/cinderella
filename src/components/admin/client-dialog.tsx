"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatPhone } from "@/lib/phone";
import { saveClient } from "@/server/actions/admin";
import { useI18n } from "./i18n";

type ClientValues = { id: number; name: string; phone: string; email: string; notes: string };

/** Create or edit a client. A new client opens straight on their profile. */
export function ClientDialog({ client, children }: { client?: ClientValues; children: ReactNode }) {
  const { t } = useI18n();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<"invalid" | "phone" | "duplicate" | null>(null);
  const [pending, startTransition] = useTransition();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    startTransition(async () => {
      const result = await saveClient({
        id: client?.id,
        name: String(form.get("name")),
        phone: String(form.get("phone")),
        email: String(form.get("email")).trim(),
        notes: client?.notes ?? "",
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setOpen(false);
      toast.success(client ? t.common.saved : t.clients.created);
      if (!client) router.push(`/admin/clienti/${result.id}`);
    });
  };

  const message =
    error === "duplicate"
      ? t.clients.duplicatePhone
      : error === "phone"
        ? t.appointments.invalidPhone
        : t.appointments.invalidForm;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{client ? t.clients.editTitle : t.clients.new}</DialogTitle>
          <DialogDescription className="sr-only">{t.nav.clients}</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="client-name">{t.common.name}</Label>
            <Input
              id="client-name"
              name="name"
              defaultValue={client?.name}
              required
              minLength={2}
              maxLength={80}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="client-phone">{t.common.phone}</Label>
            <Input
              id="client-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              defaultValue={client ? formatPhone(client.phone) : ""}
              required
              aria-invalid={error === "phone" || error === "duplicate"}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="client-email">
              {t.common.email}{" "}
              <span className="font-normal text-muted-foreground">({t.common.optional})</span>
            </Label>
            <Input id="client-email" name="email" type="email" defaultValue={client?.email} maxLength={120} />
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {message}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? t.common.saving : t.common.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
