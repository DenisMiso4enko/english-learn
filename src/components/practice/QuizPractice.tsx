"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PracticeHeader } from "@/components/practice/PracticeHeader";
import { recordPracticeAction } from "@/app/actions";
import { cn, shuffle } from "@/lib/utils";
import type { Word } from "@/types";
import { CheckCircle2, XCircle } from "lucide-react";

const AUTO_ADVANCE_MS = 1200;

interface QuizOption {
  id: string;
  text: string;
}

interface QuizPracticeProps {
  words: Word[];
  onComplete: () => void;
  onAbort: () => void;
}

function buildOptions(word: Word, pool: Word[]): QuizOption[] {
  const distractors: QuizOption[] = [];
  const seen = new Set([word.translation.trim().toLowerCase()]);

  for (const w of shuffle(pool.filter((x) => x.id !== word.id))) {
    const key = w.translation.trim().toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    distractors.push({ id: `d-${w.id}`, text: w.translation });
    if (distractors.length >= 3) break;
  }

  return shuffle([
    { id: `answer-${word.id}`, text: word.translation },
    ...distractors,
  ]);
}

export function QuizPractice({ words, onComplete, onAbort }: QuizPracticeProps) {
  const router = useRouter();
  const [sessionWords] = useState(() => words);

  const [step, setStep] = useState(0);
  const [options, setOptions] = useState<QuizOption[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [, startTransition] = useTransition();
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const total = sessionWords.length;
  const finished = step >= total;
  const current = sessionWords[step];
  const correctOptionId = current ? `answer-${current.id}` : "";

  const loadQuestion = useCallback((word: Word) => {
    setOptions(buildOptions(word, sessionWords));
    setSelectedId(null);
    setIsAdvancing(false);
  }, [sessionWords]);

  useEffect(() => {
    if (current) loadQuestion(current);
    return () => {
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
    };
  }, [current, loadQuestion]);

  const goNext = useCallback(() => {
    if (advanceTimer.current) {
      clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
    setStep((s) => s + 1);
  }, []);

  const handleSelect = (option: QuizOption) => {
    if (!current || selectedId || isAdvancing) return;

    const correct = option.id === correctOptionId;
    setSelectedId(option.id);
    setAnsweredCount((n) => n + 1);
    if (correct) setCorrectCount((n) => n + 1);

    startTransition(() => {
      void recordPracticeAction(current.id, "quiz", correct);
    });

    setIsAdvancing(true);
    advanceTimer.current = setTimeout(goNext, AUTO_ADVANCE_MS);
  };

  const handleFinish = () => {
    router.refresh();
    onComplete();
  };

  const handleAbort = () => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    if (
      answeredCount > 0 &&
      !confirm("Exit practice? Answers you already gave are saved in stats.")
    ) {
      return;
    }
    router.refresh();
    onAbort();
  };

  if (finished) {
    const accuracy =
      answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
    return (
      <Card>
        <CardContent className="space-y-5 p-8 text-center">
          <p className="text-4xl">✓</p>
          <p className="section-title">Session Complete</p>
          <p className="text-muted-foreground">
            Correct: {correctCount} of {answeredCount} ({accuracy}%)
          </p>
          <Button onClick={handleFinish} className="w-full" size="lg">
            Back to Practice
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PracticeHeader
        current={step + 1}
        total={total}
        correct={correctCount}
        answered={answeredCount}
        onAbort={handleAbort}
      />

      <Card key={current.id}>
        <CardContent className="space-y-5 p-8 text-center">
          {current.imageUrl && (
            <img
              src={current.imageUrl}
              alt=""
              className="mx-auto h-36 w-36 rounded-3xl object-cover"
            />
          )}
          <p className="text-5xl font-extrabold tracking-normal">{current.term}</p>
          {current.example && (
            <p className="font-display text-xl text-muted-foreground italic">
              {current.example}
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-3">
        {options.map((option) => {
          let state: "default" | "correct" | "wrong" = "default";
          if (selectedId) {
            if (option.id === correctOptionId) state = "correct";
            else if (option.id === selectedId) state = "wrong";
          }
          return (
            <Button
              key={option.id}
              variant="outline"
              size="lg"
              disabled={!!selectedId}
              onClick={() => handleSelect(option)}
              className={cn(
                "h-auto min-h-16 justify-start whitespace-normal rounded-2xl py-4 text-left text-base transition-colors",
                state === "correct" &&
                  "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30",
                state === "wrong" &&
                  "border-rose-500 bg-rose-50 dark:bg-rose-950/30",
              )}
            >
              <span className="flex-1">{option.text}</span>
              {selectedId && option.id === correctOptionId && (
                <CheckCircle2 className="shrink-0 text-emerald-600" />
              )}
              {selectedId &&
                option.id === selectedId &&
                option.id !== correctOptionId && (
                  <XCircle className="shrink-0 text-rose-600" />
                )}
            </Button>
          );
        })}
      </div>

      {selectedId && (
        <div className="space-y-2">
          <p className="text-center text-xs text-muted-foreground">
            {isAdvancing
              ? "Next word in a second..."
              : "Tap to continue now"}
          </p>
          <Button
            onClick={goNext}
            className="w-full"
            size="lg"
            variant={step + 1 >= total ? "default" : "secondary"}
          >
            {step + 1 >= total ? "Finish Session" : "Next Word"}
          </Button>
        </div>
      )}
    </div>
  );
}
