import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { WordCard } from "@/components/words/WordCard";
import {
  buildCategoryMap,
  getCategories,
  getRecentWords,
  getTodayProgress,
} from "@/lib/data";
import { PlusCircle, Sparkles } from "lucide-react";

export default async function HomePage() {
  const [progress, recent, categories] = await Promise.all([
    getTodayProgress(),
    getRecentWords(5),
    getCategories(),
  ]);

  const categoryMap = buildCategoryMap(categories);
  const goal = 20;
  const percent = Math.min(100, Math.round((progress.practiced / goal) * 100));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Слова</h1>
        <p className="text-sm text-muted-foreground">Изучай английский в своём ритме</p>
      </header>

      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Прогресс сегодня</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-end justify-between">
            <span className="text-3xl font-bold">{progress.practiced}</span>
            <span className="text-sm text-muted-foreground">из {goal} ответов</span>
          </div>
          <Progress value={percent} />
          {progress.practiced > 0 && (
            <p className="text-sm text-muted-foreground">
              Правильно: {progress.correct} (
              {Math.round((progress.correct / progress.practiced) * 100)}%)
            </p>
          )}
          <Button asChild className="w-full" size="lg">
            <Link href="/practice">
              <Sparkles className="mr-2" />
              Начать практику
            </Link>
          </Button>
        </CardContent>
      </Card>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Последние слова</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dictionary">Все</Link>
          </Button>
        </div>

        {recent.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
              <p className="text-muted-foreground">Пока нет слов</p>
              <Button asChild>
                <Link href="/add">
                  <PlusCircle />
                  Добавить первое слово
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {recent.map((word) => (
              <WordCard
                key={word.id}
                word={word}
                categoryName={categoryMap[word.categoryId]}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
