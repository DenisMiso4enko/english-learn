"use client";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { X } from "lucide-react";

interface PracticeHeaderProps {
  /** Номер текущего вопроса (1-based) */
  current: number;
  total: number;
  correct: number;
  answered: number;
  onAbort: () => void;
}

export function PracticeHeader({
  current,
  total,
  correct,
  answered,
  onAbort,
}: PracticeHeaderProps) {
  const remaining = Math.max(0, total - answered);
  const percent = total > 0 ? Math.round((answered / total) * 100) : 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-sm font-medium">
            Слово {current} из {total}
          </p>
          <p className="text-xs text-muted-foreground">
            Отвечено: {answered}/{total} · Осталось: {remaining} · Верно: {correct}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onAbort}
          className="shrink-0 gap-1"
        >
          <X className="h-4 w-4" />
          Прервать
        </Button>
      </div>
      <Progress value={percent} className="h-2" />
    </div>
  );
}
