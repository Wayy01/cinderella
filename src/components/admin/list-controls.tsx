"use client";

import { CaretLeftIcon, CaretRightIcon, MagnifyingGlassIcon } from "@phosphor-icons/react";
import { cn } from "cn";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useI18n } from "./i18n";

/** Writes list filters into the URL so the server re-queries and the view stays shareable. */
function useQueryUpdater() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (!("pagina" in changes)) next.delete("pagina");
    startTransition(() => router.replace(`${pathname}?${next}`));
  };

  return { params, update, pending };
}

export function SearchInput({ placeholder, className }: { placeholder: string; className?: string }) {
  const { params, update } = useQueryUpdater();
  const [value, setValue] = useState(params.get("q") ?? "");
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const timer = setTimeout(() => update({ q: value.trim() || null }), 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <div className={cn("relative", className)}>
      <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="pl-9"
      />
    </div>
  );
}

export function FilterSelect({
  name,
  value,
  options,
  label,
  className,
}: {
  name: string;
  value: string;
  options: { value: string; label: string }[];
  label: string;
  className?: string;
}) {
  const { update } = useQueryUpdater();
  return (
    <Select
      value={value}
      onValueChange={(next) => update({ [name]: next === options[0].value ? null : next })}
    >
      <SelectTrigger aria-label={label} className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function Pagination({ page, total, pageSize }: { page: number; total: number; pageSize: number }) {
  const { t } = useI18n();
  const { update, pending } = useQueryUpdater();
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;

  return (
    <div className="mt-4 flex items-center justify-between gap-4">
      <p className="text-sm text-muted-foreground tabular-nums">
        {t.common.page} {page} {t.common.of} {pages}
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          disabled={page <= 1 || pending}
          onClick={() => update({ pagina: page - 1 > 1 ? String(page - 1) : null })}
        >
          <CaretLeftIcon data-icon="inline-start" />
          {t.common.previous}
        </Button>
        <Button
          variant="outline"
          disabled={page >= pages || pending}
          onClick={() => update({ pagina: String(page + 1) })}
        >
          {t.common.next}
          <CaretRightIcon data-icon="inline-end" />
        </Button>
      </div>
    </div>
  );
}
