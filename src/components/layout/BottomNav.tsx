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

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-2.5 text-primary">
      <Globe2 className={cn("shrink-0", compact ? "h-7 w-7" : "h-8 w-8")} />
      <span
        className={cn(
          "truncate font-extrabold tracking-normal",
          compact ? "text-2xl" : "text-3xl",
        )}
      >
        Linguist
      </span>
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
    <div className="min-h-dvh w-full overflow-x-clip bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] flex-col border-r border-border/80 bg-muted px-5 py-8 xl:flex">
        <Brand />
        <nav className="mt-16 space-y-2">
          {links.map(({ href, icon: Icon, label, exact }) => {
            const active = isActive(href, exact);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex h-12 items-center gap-3 rounded-2xl px-4 text-sm font-semibold transition-all",
                  active
                    ? "bg-secondary text-secondary-foreground"
                    : "text-foreground/80 hover:bg-card",
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>
        <Link
          href="/add"
          className="mt-auto flex h-14 items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-base font-bold text-primary-foreground shadow-[0_14px_30px_rgba(0,75,227,0.22)] transition-transform active:scale-[0.99]"
        >
          <Plus className="h-5 w-5" />
          Add New Word
        </Link>
      </aside>

      <div
        className="flex min-h-dvh w-full min-w-0 flex-col xl:pl-[260px]"
      >
        <header className="sticky top-0 z-30 border-b border-border/80 bg-background/95 backdrop-blur-md xl:hidden">
          <div className="flex items-center px-4 py-3 safe-top">
            <Brand compact />
          </div>
        </header>

        <main className="w-full min-w-0 flex-1 px-4 pb-28 pt-4 xl:max-w-5xl xl:px-10 xl:pb-10 xl:pt-8">
          {children}
        </main>

        <BottomNav />
      </div>
    </div>
  );
}

export function BottomNav() {
  const isActive = useActivePath();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/70 bg-background/92 shadow-[0_-12px_32px_rgba(0,75,227,0.08)] backdrop-blur-xl safe-bottom xl:hidden">
      <div className="flex w-full items-stretch justify-around gap-1 px-2 pt-2">
        {links.map(({ href, icon: Icon, label, exact }) => {
          const active = isActive(href, exact);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-2xl px-1 py-2 text-[11px] font-semibold transition-colors sm:text-xs",
                active
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="h-6 w-6 shrink-0" />
              <span className="w-full truncate text-center">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
