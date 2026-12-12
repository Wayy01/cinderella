"use client";

import {
  ArrowSquareOutIcon,
  CalendarDotsIcon,
  CaretUpDownIcon,
  GearSixIcon,
  PlusIcon,
  ScissorsIcon,
  SignOutIcon,
  SquaresFourIcon,
  TranslateIcon,
  UsersIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Monogram } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import type { Locale } from "@/lib/i18n";
import { logout, setLocale } from "@/server/actions/admin";
import { useAppointmentUI } from "./appointment-ui";
import { useI18n } from "./i18n";

const NAV = [
  { href: "/admin", key: "overview", icon: SquaresFourIcon },
  { href: "/admin/appuntamenti", key: "appointments", icon: CalendarDotsIcon },
  { href: "/admin/clienti", key: "clients", icon: UsersIcon },
  { href: "/admin/servizi", key: "services", icon: ScissorsIcon },
  { href: "/admin/impostazioni", key: "settings", icon: GearSixIcon },
] as const;

const isActive = (pathname: string, href: string) =>
  href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

function Navigation() {
  const pathname = usePathname();
  const { t } = useI18n();
  const { setOpenMobile } = useSidebar();

  return (
    <SidebarMenu>
      {NAV.map((item) => (
        <SidebarMenuItem key={item.href}>
          <SidebarMenuButton
            asChild
            isActive={isActive(pathname, item.href)}
            size="lg"
            className="h-10 gap-3 px-3"
          >
            <Link href={item.href} onClick={() => setOpenMobile(false)}>
              <item.icon className="size-[18px]" />
              <span>{t.nav[item.key]}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}

function UserMenu({ userName }: { userName: string }) {
  const { t, locale } = useI18n();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton size="lg" className="h-12 gap-3 px-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-medium text-primary-foreground">
            {userName.slice(0, 1).toUpperCase()}
          </span>
          <span className="min-w-0 flex-1 truncate text-left text-sm font-medium">{userName}</span>
          <CaretUpDownIcon className="size-4 text-muted-foreground" />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="start"
        className="w-(--radix-dropdown-menu-trigger-width) min-w-56"
      >
        <DropdownMenuLabel className="flex items-center gap-2 text-xs text-muted-foreground">
          <TranslateIcon className="size-3.5" />
          {t.app.language}
        </DropdownMenuLabel>
        <DropdownMenuRadioGroup value={locale} onValueChange={(value) => setLocale(value as Locale)}>
          <DropdownMenuRadioItem value="it">Italiano</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="en">English</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <a href="/" target="_blank" rel="noreferrer">
            <ArrowSquareOutIcon />
            {t.app.viewSite}
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => logout()}>
          <SignOutIcon />
          {t.app.logout}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function TopBar() {
  const pathname = usePathname();
  const { t } = useI18n();
  const { openNew } = useAppointmentUI();
  const current = NAV.find((item) => isActive(pathname, item.href));

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur-sm lg:px-6">
      <SidebarTrigger className="-ml-1.5" aria-label={t.app.menu} />
      <p className="min-w-0 flex-1 truncate text-sm font-medium">{current ? t.nav[current.key] : ""}</p>
      <Button onClick={() => openNew()}>
        <PlusIcon data-icon="inline-start" weight="bold" />
        <span className="hidden sm:inline">{t.appointments.new}</span>
        <span className="sm:hidden">{t.common.add}</span>
      </Button>
    </header>
  );
}

export function AppShell({ userName, children }: { userName: string; children: ReactNode }) {
  const { t } = useI18n();

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="p-3">
          <Link href="/admin" className="flex items-center gap-3 rounded-lg p-1.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Monogram className="h-5.5 w-auto" />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-semibold">Cinderella&apos;s</span>
              <span className="block truncate text-xs text-muted-foreground">{t.app.subtitle}</span>
            </span>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup className="px-3">
            <SidebarGroupContent>
              <Navigation />
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="p-3">
          <SidebarMenu>
            <SidebarMenuItem>
              <UserMenu userName={userName} />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="min-w-0">
        <TopBar />
        <div className="mx-auto w-full max-w-7xl flex-1 p-4 lg:p-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
