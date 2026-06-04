"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PracticeHeader } from "@/components/practice/PracticeHeader";
import { recordPracticeAction } from "@/app/actions";
import { cn, shuffle } from "@/lib/utils";
import { practiceTranslation } from "@/lib/wordFields";
import type { Word } from "@/types";

type CardSide = "term" | "translation";

interface PracticeCard {
  key: string;
  wordId: string;
  side: CardSide;
  text: string;
}

interface CardMatchingPracticeProps {
  words: Word[];
  onComplete: () => void;
  onAbort: () => void;
}

const SUCCESS_MS = 380;
const WRONG_MS = 450;

function buildPracticeCards(sessionWords: Word[]): PracticeCard[] {
  const cards: PracticeCard[] = [];
  for (const word of sessionWords) {
    cards.push({
      key: `${word.id}-term`,
      wordId: word.id,
      side: "term",
      text: word.term,
    });
    cards.push({
      key: `${word.id}-tr`,
      wordId: word.id,
      side: "translation",
      text: practiceTranslation(word.translation, word.example),
    });
  }
  return shuffle(cards);
}

function saveAttempt(wordId: string, correct: boolean) {
  void recordPracticeAction(wordId, "cards", correct).catch(() => {});
}

export function CardMatchingPractice({
  words,
  onComplete,
  onAbort,
}: CardMatchingPracticeProps) {
  const router = useRouter();
  const [sessionWords] = useState(() => words);
  const [cards] = useState(() => buildPracticeCards(sessionWords));

  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [successWordId, setSuccessWordId] = useState<string | null>(null);
  const [wrongPair, setWrongPair] = useState<{
    termId: string;
    translationId: string;
  } | null>(null);
  const [inputLocked, setInputLocked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptCount, setAttemptCount] = useState(0);

  const total = sessionWords.length;
  const visibleCards = useMemo(
    () => cards.filter((c) => !matched.has(c.wordId)),
    [cards, matched],
  );

  const tryMatch = (termId: string, translationId: string) => {
    if (inputLocked) return;

    const word = sessionWords.find((w) => w.id === termId);
    if (!word) return;

    const correct = termId === translationId;
    setAttemptCount((n) => n + 1);
    saveAttempt(word.id, correct);

    if (correct) {
      setSuccessWordId(termId);
      setCorrectCount((c) => c + 1);
      setSelectedTermId(null);
      window.setTimeout(() => {
        setMatched((m) => new Set([...m, termId]));
        setSuccessWordId(null);
      }, SUCCESS_MS);
      return;
    }

    setInputLocked(true);
    setWrongPair({ termId, translationId });
    window.setTimeout(() => {
      setWrongPair(null);
      setSelectedTermId(null);
      setInputLocked(false);
    }, WRONG_MS);
  };

  const handleCardClick = (card: PracticeCard) => {
    if (matched.has(card.wordId)) return;

    if (card.side === "term") {
      if (inputLocked) return;
      setSelectedTermId((prev) => (prev === card.wordId ? null : card.wordId));
      return;
    }

    if (!selectedTermId || inputLocked) return;
    tryMatch(selectedTermId, card.wordId);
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
          You need at least 2 words for card matching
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
        Tap an English card, then its translation. Correct pairs turn green and
        disappear.
      </p>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {visibleCards.map((card) => {
          const isTerm = card.side === "term";
          const isSelectedTerm = selectedTermId === card.wordId && isTerm;
          const isSuccess = successWordId === card.wordId;
          const isWrong =
            wrongPair &&
            ((wrongPair.termId === card.wordId && isTerm) ||
              (wrongPair.translationId === card.wordId && !isTerm));

          return (
            <button
              key={card.key}
              type="button"
              onClick={() => handleCardClick(card)}
              className={cn(
                "min-h-[88px] touch-manipulation rounded-2xl border px-3 py-4 text-center text-sm font-bold transition-colors duration-150",
                isTerm
                  ? "bg-primary/8 text-foreground"
                  : "bg-secondary text-secondary-foreground",
                isSelectedTerm && "border-primary ring-2 ring-primary/35",
                isSuccess &&
                  "border-emerald-500 bg-emerald-500 text-white",
                isWrong && "border-rose-500 bg-rose-500 text-white",
              )}
            >
              <span className="line-clamp-4">{card.text}</span>
            </button>
          );
        })}
      </div>

      {done && (
        <Card>
          <CardContent className="space-y-4 p-8 text-center">
            <p className="section-title">All Pairs Matched!</p>
            <p className="text-sm text-muted-foreground">
              Attempts: {attemptCount} · Matched: {correctCount}/{total}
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
