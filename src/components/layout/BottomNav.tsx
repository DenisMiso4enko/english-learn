"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Dumbbell,
  Globe2,
  Home,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", icon: Home, label: "Home", exact: true },
  { href: "/dictionary", icon: BookOpen, label: "Dictionary", exact: false },
  { href: "/practice", icon: Dumbbell, label: "Practice", exact: false },
  { href: "/stats", icon: BarChart3, label: "Stats", exact: false },
];

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-3 text-primary">
      <Globe2 className="h-8 w-8" />
      <span className="text-3xl font-extrabold tracking-normal">Linguist</span>
    </Link>
  );
}

function useActivePath() {
  const pathname = usePathname();

  return (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const isActive = useActivePath();

  return (
    <div className="min-h-dvh bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[282px] border-r border-border/80 bg-muted px-6 py-8 lg:flex lg:flex-col">
        <Brand />
        <nav className="mt-20 space-y-3">
          {links.map(({ href, icon: Icon, label, exact }) => {
            const active = isActive(href, exact);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex h-14 items-center gap-4 rounded-2xl px-5 text-base font-semibold transition-all",
                  active
                    ? "bg-secondary text-secondary-foreground"
                    : "text-foreground/80 hover:bg-card",
                )}
              >
                <Icon className="h-6 w-6" />
                {label}
              </Link>
            );
          })}
        </nav>
        <Link
          href="/add"
          className="mt-auto flex h-16 items-center justify-center gap-3 rounded-2xl bg-primary px-5 text-lg font-bold text-primary-foreground shadow-[0_14px_30px_rgba(0,75,227,0.22)] transition-transform active:scale-[0.99]"
        >
          <Plus className="h-6 w-6" />
          Add New Word
        </Link>
      </aside>

      <header className="mx-auto flex max-w-[1160px] items-center justify-between px-6 pt-7 lg:ml-[282px] lg:px-10">
        <div className="lg:hidden">
          <Brand />
        </div>
        <nav className="hidden flex-1 items-center justify-center gap-12 lg:flex">
          {links.slice(0, 3).map(({ href, label, exact }) => {
            const active = isActive(href, exact);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "border-b-2 px-3 py-2 font-bold transition-colors",
                  active
                    ? "border-primary text-primary"
                    : "border-transparent text-foreground/80 hover:text-primary",
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden lg:block" />
      </header>

      <main className="mx-auto max-w-[1160px] px-6 pb-32 pt-16 safe-top lg:ml-[282px] lg:px-10 lg:pb-16">
        {children}
      </main>

      <BottomNav />
    </div>
  );
}

export function BottomNav() {
  const isActive = useActivePath();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/70 bg-background/88 shadow-[0_-18px_40px_rgba(0,75,227,0.08)] backdrop-blur-xl safe-bottom lg:hidden">
      <div className="mx-auto flex max-w-xl items-stretch justify-around px-4 pt-2">
        {links.map(({ href, icon: Icon, label, exact }) => {
          const active = isActive(href, exact);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-3xl px-2 py-2 text-xs font-medium transition-colors",
                active
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="h-6 w-6 shrink-0" />
              <span className="truncate">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
