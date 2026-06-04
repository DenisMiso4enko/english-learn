"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CardMatchingPractice } from "@/components/practice/CardMatchingPractice";
import { QuizPractice } from "@/components/practice/QuizPractice";
import { MatchingPractice } from "@/components/practice/MatchingPractice";
import { shuffle } from "@/lib/utils";
import type { Category, PracticeResult, Word } from "@/types";
import { Folder, Grid3x3, HelpCircle, Link2, ListChecks, Play } from "lucide-react";

type TrainingMode = "quiz" | "matching" | "cards";

interface PracticeClientProps {
  words: Word[];
  categories: Category[];
  practiceResults: PracticeResult[];
}

function getPracticeCandidates(
  words: Word[],
  practiceResults: PracticeResult[],
  categoryId: string,
): Word[] {
  const filtered =
    categoryId === "all" ? words : words.filter((w) => w.categoryId === categoryId);

  const resultsByWord = new Map<string, PracticeResult[]>();
  for (const result of practiceResults) {
    const wordResults = resultsByWord.get(result.wordId) ?? [];
    wordResults.push(result);
    resultsByWord.set(result.wordId, wordResults);
  }

  return filtered.filter((word) => {
    const wordResults = resultsByWord.get(word.id) ?? [];
    if (wordResults.length === 0) return true;
    return wordResults.some((result) => !result.correct);
  });
}

function pickQuizWords(
  words: Word[],
  practiceResults: PracticeResult[],
  categoryId: string,
): Word[] {
  return shuffle(getPracticeCandidates(words, practiceResults, categoryId)).slice(0, 10);
}

function pickMatchingWords(
  words: Word[],
  practiceResults: PracticeResult[],
  categoryId: string,
): Word[] {
  const candidates = getPracticeCandidates(words, practiceResults, categoryId);
  return shuffle(candidates).slice(0, Math.min(6, candidates.length));
}

function pickCardWords(
  words: Word[],
  practiceResults: PracticeResult[],
  categoryId: string,
): Word[] {
  const candidates = shuffle(
    getPracticeCandidates(words, practiceResults, categoryId),
  );
  const pairCount =
    candidates.length >= 8 ? 8 : candidates.length >= 6 ? 6 : candidates.length;
  return candidates.slice(0, Math.max(2, pairCount));
}

export function PracticeClient({
  words,
  categories,
  practiceResults,
}: PracticeClientProps) {
  const [categoryId, setCategoryId] = useState<string>("all");
  const [activeMode, setActiveMode] = useState<TrainingMode | null>(null);
  const [selectedMode, setSelectedMode] = useState<TrainingMode>("quiz");
  /** Fixed word set for the whole session, unaffected by revalidation. */
  const [sessionWords, setSessionWords] = useState<Word[] | null>(null);

  const practiceCandidates = useMemo(
    () => getPracticeCandidates(words, practiceResults, categoryId),
    [words, practiceResults, categoryId],
  );

  const previewQuizCount = useMemo(() => {
    return Math.min(10, practiceCandidates.length);
  }, [practiceCandidates]);

  const previewMatchCount = useMemo(() => {
    return Math.min(6, practiceCandidates.length);
  }, [practiceCandidates]);

  const previewCardPairs = useMemo(() => {
    const n = practiceCandidates.length;
    if (n >= 8) return 8;
    if (n >= 6) return 6;
    return n;
  }, [practiceCandidates]);

  const exitPractice = () => {
    setSessionWords(null);
    setActiveMode(null);
  };

  const startQuiz = () => {
    setSessionWords(pickQuizWords(words, practiceResults, categoryId));
    setActiveMode("quiz");
  };

  const startMatching = () => {
    setSessionWords(pickMatchingWords(words, practiceResults, categoryId));
    setActiveMode("matching");
  };

  const startCards = () => {
    setSessionWords(pickCardWords(words, practiceResults, categoryId));
    setActiveMode("cards");
  };

  if (activeMode === "quiz" && sessionWords) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-6 sm:space-y-8">
        <h1 className="page-title">Multiple Choice</h1>
        <QuizPractice
          key={`quiz-${sessionWords.map((w) => w.id).join(",")}`}
          words={sessionWords}
          onComplete={exitPractice}
          onAbort={exitPractice}
        />
      </div>
    );
  }

  if (activeMode === "matching" && sessionWords) {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-6 sm:space-y-8">
        <h1 className="page-title">Matching</h1>
        <MatchingPractice
          key={`match-${sessionWords.map((w) => w.id).join(",")}`}
          words={sessionWords}
          onComplete={exitPractice}
          onAbort={exitPractice}
        />
      </div>
    );
  }

  if (activeMode === "cards" && sessionWords) {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-6 sm:space-y-8">
        <h1 className="page-title">Card Match</h1>
        <CardMatchingPractice
          key={`cards-${sessionWords.map((w) => w.id).join(",")}`}
          words={sessionWords}
          onComplete={exitPractice}
          onAbort={exitPractice}
        />
      </div>
    );
  }

  return (
    <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_440px]">
      <section className="space-y-10">
        <header>
          <h1 className="page-title">Practice</h1>
          <p className="mt-3 font-display text-2xl text-muted-foreground">
            Choose a mode and folder
          </p>
        </header>

        <div className="space-y-4">
          <label className="text-lg font-bold">Folder</label>
          <Select value={categoryId} onValueChange={setCategoryId}>
            <SelectTrigger className="h-20 rounded-3xl">
              <div className="flex items-center gap-4">
                <Folder className="h-8 w-8 text-primary" />
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Words</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {words.length > 0 && practiceCandidates.length === 0 ? (
          <Card className="bg-secondary">
            <CardContent className="p-7 text-center text-secondary-foreground">
              All available words have already been answered correctly. Words
              with mistakes will return to practice.
            </CardContent>
          </Card>
        ) : null}

        {words.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              Add words to start practicing
            </CardContent>
          </Card>
        ) : practiceCandidates.length > 0 ? (
          <Tabs
            value={selectedMode}
            onValueChange={(value) => setSelectedMode(value as TrainingMode)}
            className="w-full space-y-8"
          >
            <div className="space-y-4">
              <p className="text-lg font-bold">Training Mode</p>
              <TabsList className="grid h-auto w-full grid-cols-1 gap-2 sm:grid-cols-3">
                <TabsTrigger value="quiz" className="gap-3 py-3 text-base">
                  <ListChecks />
                  4 Options
                </TabsTrigger>
                <TabsTrigger value="cards" className="gap-3 py-3 text-base">
                  <Grid3x3 />
                  Cards
                </TabsTrigger>
                <TabsTrigger value="matching" className="gap-3 py-3 text-base">
                  <Link2 />
                  Columns
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="quiz" className="space-y-8">
              <Card className="bg-card">
                <CardContent className="flex gap-6 p-8">
                  <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
                    <HelpCircle className="h-8 w-8" />
                  </div>
                  <div>
                    <h2 className="section-title">How It Works</h2>
                    <p className="mt-4 font-display text-xl leading-9 text-muted-foreground">
                      You’ll see an English word and choose the correct
                      translation from 4 options. Words answered correctly are
                      skipped in the next session.
                    </p>
                  </div>
                </CardContent>
              </Card>

              {previewQuizCount < 4 ? (
                <p className="text-sm font-semibold text-amber-700">
                  Multiple choice needs at least 4 available words.
                </p>
              ) : null}

              <Button
                className="w-full"
                size="lg"
                disabled={previewQuizCount < 4}
                onClick={startQuiz}
              >
                <Play />
                Start ({previewQuizCount} words)
              </Button>
            </TabsContent>

            <TabsContent value="cards" className="space-y-8">
              <Card className="bg-card">
                <CardContent className="flex gap-6 p-8">
                  <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
                    <Grid3x3 className="h-8 w-8" />
                  </div>
                  <div>
                    <h2 className="section-title">How It Works</h2>
                    <p className="mt-4 font-display text-xl leading-9 text-muted-foreground">
                      English and translation cards are shuffled on one screen
                      (12 or 16 cards). Tap a word, then its translation. Correct
                      pairs turn green and disappear; wrong pairs flash red.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Button
                className="w-full"
                size="lg"
                disabled={previewCardPairs < 2}
                onClick={startCards}
              >
                <Play />
                Start ({previewCardPairs} pairs · {previewCardPairs * 2} cards)
              </Button>
            </TabsContent>

            <TabsContent value="matching" className="space-y-8">
              <Card className="bg-card">
                <CardContent className="flex gap-6 p-8">
                  <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
                    <HelpCircle className="h-8 w-8" />
                  </div>
                  <div>
                    <h2 className="section-title">How It Works</h2>
                    <p className="mt-4 font-display text-xl leading-9 text-muted-foreground">
                      Match English words with translations in two columns.
                      Wrong attempts are saved in stats and may return in future
                      sessions.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Button
                className="w-full"
                size="lg"
                disabled={previewMatchCount < 2}
                onClick={startMatching}
              >
                <Play />
                Start ({previewMatchCount} pairs)
              </Button>
            </TabsContent>
          </Tabs>
        ) : null}
      </section>

      <aside className="hidden space-y-8 xl:block">
        <Card className="bg-secondary">
          <CardContent className="space-y-5 p-9">
            <div className="flex items-center justify-between">
              <p className="font-bold uppercase tracking-wide text-secondary-foreground">
                Your Progress
              </p>
              <p className="text-2xl font-extrabold text-primary">85%</p>
            </div>
            <Progress value={85} />
            <p className="font-display leading-7 text-muted-foreground">
              You learned 12 new words over the last week. Keep going!
            </p>
          </CardContent>
        </Card>

        <Card className="overflow-hidden bg-primary text-primary-foreground">
          <CardContent className="relative min-h-72 p-9">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.22),transparent_32%)]" />
            <div className="relative mt-24">
              <p className="text-sm font-bold opacity-80">Daily Tip</p>
              <h2 className="font-display mt-3 text-3xl font-bold leading-tight">
                Spaced repetition improves recall
              </h2>
            </div>
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}
