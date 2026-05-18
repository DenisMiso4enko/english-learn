"use client";

import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";

interface StatsCalendarProps {
  activityMap: Record<string, number>;
}

export function StatsCalendar({ activityMap }: StatsCalendarProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();

  const selectedCount = selectedDate
    ? activityMap[selectedDate.toISOString().slice(0, 10)] ?? 0
    : null;

  return (
    <>
      <Calendar
        mode="single"
        selected={selectedDate}
        onSelect={setSelectedDate}
        activityMap={activityMap}
        className="rounded-lg border"
      />
      {selectedDate && (
        <p className="text-sm text-muted-foreground">
          {selectedDate.toLocaleDateString("ru-RU")}: {selectedCount}{" "}
          {selectedCount === 1 ? "ответ" : "ответов"}
        </p>
      )}
    </>
  );
}
