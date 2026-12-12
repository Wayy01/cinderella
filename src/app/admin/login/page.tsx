import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/login-form";
import { Monogram } from "@/components/brand/logo";
import { getDictionary } from "@/lib/i18n";
import { getSession } from "@/server/auth";
import { getAdminLocale } from "@/server/locale";

export const metadata = { title: "Accedi" };

async function LocalisedForm({ searchParams }: Pick<PageProps<"/admin/login">, "searchParams">) {
  const [query, locale] = await Promise.all([searchParams, getAdminLocale(), connection()]);
  if (await getSession()) redirect("/admin");
  const next = Array.isArray(query.next) ? query.next[0] : query.next;
  return <LoginForm t={getDictionary(locale).login} next={next ?? ""} />;
}

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Monogram className="h-8 w-auto" />
          </span>
          <p className="text-sm font-medium text-muted-foreground">Cinderella&apos;s Beauty Salon</p>
        </div>
        <Suspense fallback={<div className="h-80 animate-pulse rounded-xl border bg-card" />}>
          <LocalisedForm searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
