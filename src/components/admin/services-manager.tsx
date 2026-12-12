"use client";

import {
  ArrowDownIcon,
  ArrowUpIcon,
  DotsThreeIcon,
  PencilSimpleIcon,
  PlusIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { useState, useTransition, type FormEvent } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { formatDuration, formatPrice } from "@/lib/time";
import {
  deleteCategory,
  deleteService,
  moveService,
  saveCategory,
  saveService,
  setServiceActive,
} from "@/server/actions/admin";
import type { AdminCategory, AdminService } from "@/server/admin-data";
import { useI18n } from "./i18n";
import { PageHeader } from "./page-header";

type ServiceDraft = Partial<AdminService> & { categoryId: number };
type CategoryDraft = { id?: number; name: string; description: string };
type Confirm = { kind: "service"; id: number } | { kind: "category"; id: number };

export function ServicesManager({ catalog }: { catalog: AdminCategory[] }) {
  const { t, intl } = useI18n();
  const [serviceDraft, setServiceDraft] = useState<ServiceDraft | null>(null);
  const [categoryDraft, setCategoryDraft] = useState<CategoryDraft | null>(null);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [pending, startTransition] = useTransition();

  const run = (action: () => Promise<{ ok: boolean; error?: string }>, success?: string) =>
    startTransition(async () => {
      const result = await action();
      if (result.ok) {
        if (success) toast.success(success);
      } else {
        toast.error(result.error === "not_empty" ? t.services.categoryNotEmpty : t.common.error);
      }
    });

  const price = (service: AdminService) =>
    service.priceCents === null
      ? t.services.noPrice
      : `${service.priceFrom ? `${t.services.from} ` : ""}${formatPrice(service.priceCents, intl)}`;

  return (
    <>
      <PageHeader title={t.nav.services} description={t.services.hint}>
        <Button variant="outline" onClick={() => setCategoryDraft({ name: "", description: "" })}>
          <PlusIcon data-icon="inline-start" weight="bold" />
          {t.services.newCategory}
        </Button>
        {catalog.length > 0 && (
          <Button onClick={() => setServiceDraft({ categoryId: catalog[0].id })}>
            <PlusIcon data-icon="inline-start" weight="bold" />
            {t.services.new}
          </Button>
        )}
      </PageHeader>

      <div className="grid gap-6">
        {catalog.map((category) => (
          <section key={category.id} className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
            <header className="flex items-start justify-between gap-4 border-b px-4 py-3.5">
              <div className="min-w-0">
                <h2 className="text-base font-medium">{category.name}</h2>
                {category.description && (
                  <p className="mt-0.5 text-sm text-muted-foreground">{category.description}</p>
                )}
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t.common.actions}
                    className="-mr-1.5 shrink-0"
                  >
                    <DotsThreeIcon weight="bold" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={() => setServiceDraft({ categoryId: category.id })}>
                    <PlusIcon />
                    {t.services.new}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() =>
                      setCategoryDraft({
                        id: category.id,
                        name: category.name,
                        description: category.description,
                      })
                    }
                  >
                    <PencilSimpleIcon />
                    {t.services.editCategory}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={() => setConfirm({ kind: "category", id: category.id })}
                  >
                    <TrashIcon />
                    {t.common.delete}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </header>

            {category.services.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">{t.services.empty}</p>
            ) : (
              <ul className="divide-y">
                {category.services.map((service, index) => (
                  <li key={service.id} className="flex items-center gap-3 px-4 py-3 sm:gap-6">
                    <div className={`min-w-0 flex-1 ${service.active ? "" : "opacity-55"}`}>
                      <p className="truncate text-sm font-medium">{service.name}</p>
                      <p className="text-sm text-muted-foreground tabular-nums sm:hidden">
                        {formatDuration(service.durationMin)}, {price(service)}
                      </p>
                      <p className="hidden truncate text-sm text-muted-foreground sm:block">
                        {service.description}
                      </p>
                    </div>
                    <p className="hidden w-20 shrink-0 text-sm tabular-nums sm:block">
                      {formatDuration(service.durationMin)}
                    </p>
                    <p
                      className={`hidden w-24 shrink-0 text-right text-sm tabular-nums sm:block ${
                        service.priceCents === null ? "text-muted-foreground" : ""
                      }`}
                    >
                      {price(service)}
                    </p>
                    <Switch
                      checked={service.active}
                      disabled={pending}
                      aria-label={`${t.services.active}: ${service.name}`}
                      onCheckedChange={(checked) => run(() => setServiceActive(service.id, checked))}
                    />
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={t.common.actions}
                          className="-mr-1.5 shrink-0"
                        >
                          <DotsThreeIcon weight="bold" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onSelect={() => setServiceDraft(service)}>
                          <PencilSimpleIcon />
                          {t.common.edit}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          disabled={index === 0}
                          onSelect={() => run(() => moveService(service.id, -1))}
                        >
                          <ArrowUpIcon />
                          {t.services.moveUp}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          disabled={index === category.services.length - 1}
                          onSelect={() => run(() => moveService(service.id, 1))}
                        >
                          <ArrowDownIcon />
                          {t.services.moveDown}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          variant="destructive"
                          onSelect={() => setConfirm({ kind: "service", id: service.id })}
                        >
                          <TrashIcon />
                          {t.common.delete}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {serviceDraft && (
        <ServiceDialog
          key={serviceDraft.id ?? `new-${serviceDraft.categoryId}`}
          draft={serviceDraft}
          catalog={catalog}
          onClose={() => setServiceDraft(null)}
        />
      )}
      {categoryDraft && (
        <CategoryDialog
          key={categoryDraft.id ?? "new"}
          draft={categoryDraft}
          onClose={() => setCategoryDraft(null)}
        />
      )}

      <AlertDialog open={confirm !== null} onOpenChange={(open) => !open && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm?.kind === "category" ? t.services.deleteCategoryTitle : t.services.deleteTitle}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm?.kind === "category" ? t.services.categoryNotEmpty : t.services.deleteText}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.common.cancel}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (!confirm) return;
                run(
                  () => (confirm.kind === "service" ? deleteService(confirm.id) : deleteCategory(confirm.id)),
                  t.common.deleted,
                );
              }}
            >
              {t.common.delete}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function ServiceDialog({
  draft,
  catalog,
  onClose,
}: {
  draft: ServiceDraft;
  catalog: AdminCategory[];
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [categoryId, setCategoryId] = useState(String(draft.categoryId));
  const [priceFrom, setPriceFrom] = useState(draft.priceFrom ?? false);
  const [active, setActive] = useState(draft.active ?? true);
  const [invalid, setInvalid] = useState(false);
  const [pending, startTransition] = useTransition();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const rawPrice = String(form.get("price")).trim().replace(",", ".");
    const priceCents = rawPrice === "" ? null : Math.round(Number(rawPrice) * 100);
    if (priceCents !== null && !Number.isFinite(priceCents)) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    startTransition(async () => {
      const result = await saveService({
        id: draft.id,
        categoryId: Number(categoryId),
        name: String(form.get("name")),
        description: String(form.get("description")),
        durationMin: Number(form.get("duration")),
        priceCents,
        priceFrom,
        active,
      });
      if (result.ok) {
        toast.success(t.common.saved);
        onClose();
      } else setInvalid(true);
    });
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{draft.id ? t.services.editTitle : t.services.new}</DialogTitle>
          <DialogDescription className="sr-only">{t.nav.services}</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="service-name">{t.common.name}</Label>
            <Input
              id="service-name"
              name="name"
              defaultValue={draft.name}
              required
              minLength={2}
              maxLength={80}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="service-category">{t.services.category}</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger id="service-category" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {catalog.map((category) => (
                  <SelectItem key={category.id} value={String(category.id)}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="service-description">{t.services.description}</Label>
            <Textarea
              id="service-description"
              name="description"
              rows={4}
              maxLength={600}
              defaultValue={draft.description}
              aria-describedby="service-description-hint"
            />
            <p id="service-description-hint" className="text-xs text-muted-foreground">
              {t.services.descriptionHint}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="service-duration">{t.services.durationMinutes}</Label>
              <Input
                id="service-duration"
                name="duration"
                type="number"
                inputMode="numeric"
                min={5}
                max={720}
                step={5}
                defaultValue={draft.durationMin ?? 30}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="service-price">{t.services.price}</Label>
              <Input
                id="service-price"
                name="price"
                inputMode="decimal"
                defaultValue={draft.priceCents == null ? "" : String(draft.priceCents / 100)}
                aria-describedby="service-price-hint"
              />
            </div>
            <p id="service-price-hint" className="col-span-2 -mt-2 text-xs text-muted-foreground">
              {t.services.priceHint}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Checkbox
              id="service-from"
              checked={priceFrom}
              onCheckedChange={(v) => setPriceFrom(v === true)}
            />
            <Label htmlFor="service-from" className="font-normal">
              {t.services.priceFrom}
            </Label>
          </div>
          <div className="flex items-center justify-between gap-4 rounded-lg border px-3 py-2.5">
            <Label htmlFor="service-active" className="font-normal">
              {t.services.active}
            </Label>
            <Switch id="service-active" checked={active} onCheckedChange={setActive} />
          </div>
          {invalid && (
            <p role="alert" className="text-sm text-destructive">
              {t.appointments.invalidForm}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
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

function CategoryDialog({ draft, onClose }: { draft: CategoryDraft; onClose: () => void }) {
  const { t } = useI18n();
  const [invalid, setInvalid] = useState(false);
  const [pending, startTransition] = useTransition();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await saveCategory({
        id: draft.id,
        name: String(form.get("name")),
        description: String(form.get("description")),
      });
      if (result.ok) {
        toast.success(t.common.saved);
        onClose();
      } else setInvalid(true);
    });
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{draft.id ? t.services.editCategory : t.services.newCategory}</DialogTitle>
          <DialogDescription className="sr-only">{t.nav.services}</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="category-name">{t.common.name}</Label>
            <Input
              id="category-name"
              name="name"
              defaultValue={draft.name}
              required
              minLength={2}
              maxLength={60}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="category-description">{t.services.description}</Label>
            <Textarea
              id="category-description"
              name="description"
              rows={3}
              maxLength={300}
              defaultValue={draft.description}
            />
          </div>
          {invalid && (
            <p role="alert" className="text-sm text-destructive">
              {t.appointments.invalidForm}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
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
