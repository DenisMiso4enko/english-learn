"use client";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { X } from "lucide-react";

interface PracticeHeaderProps {
  /** Current question number (1-based) */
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
    <div className="space-y-4 rounded-3xl border border-border/80 bg-card p-5 shadow-[0_16px_40px_rgba(0,75,227,0.05)]">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-lg font-bold">
            Word {current} of {total}
          </p>
          <p className="text-sm text-muted-foreground">
            Answered: {answered}/{total} · Remaining: {remaining} · Correct: {correct}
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
          Exit
        </Button>
      </div>
      <Progress value={percent} />
    </div>
  );
}
