"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PracticeHeader } from "@/components/practice/PracticeHeader";
import { recordPracticeAction } from "@/app/actions";
import { cn, shuffle } from "@/lib/utils";
import { practiceTranslation } from "@/lib/wordFields";
import type { Word } from "@/types";

interface MatchingPracticeProps {
  words: Word[];
  onComplete: () => void;
  onAbort: () => void;
}

export function MatchingPractice({ words, onComplete, onAbort }: MatchingPracticeProps) {
  const router = useRouter();
  const [sessionWords] = useState(() => words);
  const [shuffledTranslations] = useState(() =>
    shuffle(
      sessionWords.map((w) => ({
        id: w.id,
        text: practiceTranslation(w.translation, w.example),
      })),
    ),
  );

  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [selectedTranslationId, setSelectedTranslationId] = useState<string | null>(
    null,
  );
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [wrongPair, setWrongPair] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptCount, setAttemptCount] = useState(0);
  const [, startTransition] = useTransition();
  const busyRef = useRef(false);

  const total = sessionWords.length;

  const tryMatch = (termId: string, translationId: string) => {
    if (busyRef.current) return;
    busyRef.current = true;

    const word = sessionWords.find((w) => w.id === termId);
    if (!word) {
      busyRef.current = false;
      return;
    }

    const correct = termId === translationId;
    setAttemptCount((n) => n + 1);

    startTransition(() => {
      void recordPracticeAction(word.id, "matching", correct);
    });

    if (correct) {
      setMatched((m) => new Set([...m, termId]));
      setCorrectCount((c) => c + 1);
      setSelectedTermId(null);
      setSelectedTranslationId(null);
      busyRef.current = false;
    } else {
      setWrongPair(true);
      setTimeout(() => {
        setWrongPair(false);
        setSelectedTermId(null);
        setSelectedTranslationId(null);
        busyRef.current = false;
      }, 600);
    }
  };

  const handleTermClick = (id: string) => {
    if (matched.has(id) || busyRef.current) return;
    setSelectedTermId(id);
    if (selectedTranslationId) tryMatch(id, selectedTranslationId);
  };

  const handleTranslationClick = (id: string) => {
    if (matched.has(id) || busyRef.current) return;
    setSelectedTranslationId(id);
    if (selectedTermId) tryMatch(selectedTermId, id);
  };

  const done = matched.size === total;
  const answered = matched.size;

  const handleFinish = () => {
    router.refresh();
    onComplete();
  };

  const handleAbort = () => {
    if (
      answered > 0 &&
      !confirm("Exit practice? Answers you already gave are saved.")
    ) {
      return;
    }
    router.refresh();
    onAbort();
  };

  if (sessionWords.length < 2) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-muted-foreground">
          You need at least 2 words for matching
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PracticeHeader
        current={done ? total : answered + 1}
        total={total}
        correct={correctCount}
        answered={answered}
        onAbort={handleAbort}
      />

      <p className="text-center font-display text-xl text-muted-foreground">
        Select a word on the left, then its translation on the right
      </p>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          {sessionWords.map((word) => (
            <button
              key={word.id}
              type="button"
              disabled={matched.has(word.id)}
              onClick={() => handleTermClick(word.id)}
              className={cn(
                "w-full rounded-2xl border bg-card px-4 py-4 text-left text-base font-bold transition-all",
                matched.has(word.id) &&
                  "border-emerald-500/50 bg-emerald-50/50 opacity-50 dark:bg-emerald-950/20",
                selectedTermId === word.id && "border-primary ring-2 ring-primary/30",
                wrongPair &&
                  selectedTermId === word.id &&
                  "border-rose-500 bg-rose-50 dark:bg-rose-950/30",
              )}
            >
              {word.term}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {shuffledTranslations.map((item) => (
            <button
              key={`tr-${item.id}`}
              type="button"
              disabled={matched.has(item.id)}
              onClick={() => handleTranslationClick(item.id)}
              className={cn(
                "w-full rounded-2xl border bg-card px-4 py-4 text-left text-base transition-all",
                matched.has(item.id) &&
                  "border-emerald-500/50 bg-emerald-50/50 opacity-50 dark:bg-emerald-950/20",
                selectedTranslationId === item.id &&
                  "border-primary ring-2 ring-primary/30",
                wrongPair &&
                  selectedTranslationId === item.id &&
                  "border-rose-500 bg-rose-50 dark:bg-rose-950/30",
              )}
            >
              {item.text}
            </button>
          ))}
        </div>
      </div>

      {done && (
        <Card>
          <CardContent className="space-y-4 p-8 text-center">
            <p className="section-title">All Pairs Matched!</p>
            <p className="text-sm text-muted-foreground">
              Attempts: {attemptCount} · First-try correct: {correctCount}/{total}
            </p>
            <Button onClick={handleFinish} className="w-full" size="lg">
              Back to Practice
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
