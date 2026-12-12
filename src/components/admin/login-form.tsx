"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Dictionary } from "@/lib/i18n";
import { login, type LoginState } from "@/server/actions/admin";

export function LoginForm({ t, next }: { t: Dictionary["login"]; next: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});

  return (
    <form action={action} className="rounded-xl border bg-card p-6 shadow-xs sm:p-8">
      <h1 className="text-xl font-semibold tracking-tight">{t.title}</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">{t.subtitle}</p>

      <input type="hidden" name="next" value={next} />
      <div className="mt-6 grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="username">{t.username}</Label>
          <Input
            id="username"
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            defaultValue={state.username}
            required
            className="h-10"
            aria-invalid={state.error === "invalid"}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">{t.password}</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="h-10"
            aria-invalid={state.error === "invalid"}
          />
        </div>
        {state.error && (
          <p role="alert" className="text-sm text-destructive">
            {t[state.error]}
          </p>
        )}
        <Button type="submit" size="lg" disabled={pending} className="mt-1 w-full">
          {pending ? t.submitting : t.submit}
        </Button>
      </div>
    </form>
  );
}
