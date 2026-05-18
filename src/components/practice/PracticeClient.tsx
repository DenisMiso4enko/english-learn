"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QuizPractice } from "@/components/practice/QuizPractice";
import { MatchingPractice } from "@/components/practice/MatchingPractice";
import { shuffle } from "@/lib/utils";
import type { Category, Word } from "@/types";
import { Link2, ListChecks } from "lucide-react";

interface PracticeClientProps {
  words: Word[];
  categories: Category[];
}

function pickQuizWords(words: Word[], categoryId: string): Word[] {
  const filtered =
    categoryId === "all" ? words : words.filter((w) => w.categoryId === categoryId);
  return shuffle(filtered).slice(0, 10);
}

function pickMatchingWords(words: Word[], categoryId: string): Word[] {
  const filtered =
    categoryId === "all" ? words : words.filter((w) => w.categoryId === categoryId);
  return shuffle(filtered).slice(0, Math.min(6, filtered.length));
}

export function PracticeClient({ words, categories }: PracticeClientProps) {
  const [categoryId, setCategoryId] = useState<string>("all");
  const [activeMode, setActiveMode] = useState<"quiz" | "matching" | null>(null);
  /** Зафиксированный набор слов на всю сессию — не меняется при revalidate */
  const [sessionWords, setSessionWords] = useState<Word[] | null>(null);

  const previewQuizCount = useMemo(() => {
    const filtered =
      categoryId === "all" ? words : words.filter((w) => w.categoryId === categoryId);
    return Math.min(10, filtered.length);
  }, [words, categoryId]);

  const previewMatchCount = useMemo(() => {
    const filtered =
      categoryId === "all" ? words : words.filter((w) => w.categoryId === categoryId);
    return Math.min(6, filtered.length);
  }, [words, categoryId]);

  const exitPractice = () => {
    setSessionWords(null);
    setActiveMode(null);
  };

  const startQuiz = () => {
    setSessionWords(pickQuizWords(words, categoryId));
    setActiveMode("quiz");
  };

  const startMatching = () => {
    setSessionWords(pickMatchingWords(words, categoryId));
    setActiveMode("matching");
  };

  if (activeMode === "quiz" && sessionWords) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-bold">Выбор ответа</h1>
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
      <div className="space-y-4">
        <h1 className="text-xl font-bold">Сопоставление</h1>
        <MatchingPractice
          key={`match-${sessionWords.map((w) => w.id).join(",")}`}
          words={sessionWords}
          onComplete={exitPractice}
          onAbort={exitPractice}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">Практика</h1>
        <p className="text-sm text-muted-foreground">
          Выберите режим и папку со словами
        </p>
      </header>

      <div className="space-y-2">
        <label className="text-sm font-medium">Папка</label>
        <Select value={categoryId} onValueChange={setCategoryId}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Все слова</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {previewQuizCount < 4 && categoryId !== "all" && words.length >= 4 ? (
        <p className="text-sm text-amber-600">
          В этой папке мало слов для викторины. Добавьте ещё или выберите «Все слова».
        </p>
      ) : null}

      {words.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-muted-foreground">
            Добавьте слова, чтобы начать практику
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="quiz" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="quiz" className="gap-2">
              <ListChecks className="h-4 w-4" />
              4 варианта
            </TabsTrigger>
            <TabsTrigger value="matching" className="gap-2">
              <Link2 className="h-4 w-4" />
              Сопоставить
            </TabsTrigger>
          </TabsList>
          <TabsContent value="quiz" className="mt-4 space-y-3">
            <Card>
              <CardContent className="p-4 text-sm text-muted-foreground">
                Слово на английском — выберите перевод из 4 вариантов. В сессии ровно{" "}
                {previewQuizCount} слов, после ответа переход автоматически (можно
                нажать «Следующее»).
              </CardContent>
            </Card>
            <Button
              className="w-full"
              size="lg"
              disabled={previewQuizCount < 4}
              onClick={startQuiz}
            >
              Начать — {previewQuizCount} слов
            </Button>
          </TabsContent>
          <TabsContent value="matching" className="mt-4 space-y-3">
            <Card>
              <CardContent className="p-4 text-sm text-muted-foreground">
                Сопоставьте английские слова с переводами в двух колонках.
              </CardContent>
            </Card>
            <Button
              className="w-full"
              size="lg"
              disabled={previewMatchCount < 2}
              onClick={startMatching}
            >
              Начать — {previewMatchCount} пар
            </Button>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
