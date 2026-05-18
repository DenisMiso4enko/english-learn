"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Home, LineChart, PlusCircle, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", icon: Home, label: "Главная", exact: true },
  { href: "/dictionary", icon: BookOpen, label: "Словарь", exact: false },
  { href: "/add", icon: PlusCircle, label: "Добавить", exact: false },
  { href: "/practice", icon: Sparkles, label: "Практика", exact: false },
  { href: "/stats", icon: LineChart, label: "Статистика", exact: false },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 safe-bottom">
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-1 pt-1">
        {links.map(({ href, icon: Icon, label, exact }) => {
          const isActive = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center gap-0.5 px-1 py-2 text-[10px] font-medium transition-colors",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="truncate">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
