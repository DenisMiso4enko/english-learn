"use client";

import { useMemo, useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { buildActivityMap, formatLocalDateKey } from "@/lib/dates";
import type { PracticeResult } from "@/types";

interface StatsCalendarProps {
  practiceResults: PracticeResult[];
}

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function StatsCalendar({ practiceResults }: StatsCalendarProps) {
  const activityMap = useMemo(
    () => buildActivityMap(practiceResults, formatLocalDateKey),
    [practiceResults],
  );

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(() =>
    startOfLocalDay(new Date()),
  );

  const selectedCount = selectedDate
    ? (activityMap[formatLocalDateKey(selectedDate)] ?? 0)
    : null;

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <Calendar
        mode="single"
        selected={selectedDate}
        onSelect={setSelectedDate}
        activityMap={activityMap}
        defaultMonth={selectedDate}
        className="w-full rounded-2xl border border-border/60 bg-muted/40 p-4"
      />
      {selectedDate && (
        <p className="text-sm text-muted-foreground" suppressHydrationWarning>
          {selectedDate.toLocaleDateString("ru-RU", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
          {": "}
          <span className="font-semibold text-foreground">{selectedCount}</span>{" "}
          {selectedCount === 1 ? "answer" : "answers"}
        </p>
      )}
    </div>
  );
}
