"use client";

import * as React from "react";
import { DayPicker } from "react-day-picker";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export type CalendarProps = React.ComponentProps<typeof DayPicker> & {
  activityMap?: Record<string, number>;
};

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  activityMap = {},
  modifiers,
  modifiersClassNames,
  ...props
}: CalendarProps) {
  const activityDays = Object.entries(activityMap)
    .filter(([, count]) => count > 0)
    .map(([date]) => {
      const [y, m, d] = date.split("-").map(Number);
      return new Date(y, m - 1, d);
    });

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-1", className)}
      modifiers={{
        active: activityDays,
        ...modifiers,
      }}
      modifiersClassNames={{
        active:
          "font-semibold text-primary [&>button]:after:absolute [&>button]:after:bottom-1 [&>button]:after:left-1/2 [&>button]:after:h-1.5 [&>button]:after:w-1.5 [&>button]:after:-translate-x-1/2 [&>button]:after:rounded-full [&>button]:after:bg-primary",
        ...modifiersClassNames,
      }}
      classNames={{
        months: "flex w-full flex-col",
        month: "flex w-full flex-col gap-3",
        month_caption: "relative flex items-center justify-center py-1",
        caption_label: "text-sm font-semibold",
        nav: "flex items-center gap-1",
        button_previous: cn(
          buttonVariants({ variant: "outline" }),
          "absolute left-0 z-10 h-8 w-8 rounded-full bg-background/80 p-0 opacity-80 hover:opacity-100",
        ),
        button_next: cn(
          buttonVariants({ variant: "outline" }),
          "absolute right-0 z-10 h-8 w-8 rounded-full bg-background/80 p-0 opacity-80 hover:opacity-100",
        ),
        month_grid: "w-full border-collapse",
        weekdays: "flex",
        weekday:
          "flex-1 text-center text-[0.7rem] font-medium uppercase tracking-wide text-muted-foreground",
        week: "mt-1 flex w-full",
        day: "relative flex flex-1 items-center justify-center p-0.5",
        day_button: cn(
          buttonVariants({ variant: "ghost" }),
          "relative h-9 w-9 rounded-full p-0 text-sm font-normal aria-selected:opacity-100",
        ),
        selected:
          "[&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:hover:bg-primary [&>button]:hover:text-primary-foreground",
        today:
          "[&>button]:ring-2 [&>button]:ring-primary/35 [&>button]:ring-offset-2 [&>button]:ring-offset-background",
        outside: "[&>button]:text-muted-foreground [&>button]:opacity-40",
        disabled: "text-muted-foreground opacity-40",
        hidden: "invisible",
        ...classNames,
      }}
      {...props}
    />
  );
}
Calendar.displayName = "Calendar";

export { Calendar };
