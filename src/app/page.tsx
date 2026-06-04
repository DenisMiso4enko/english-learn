import Link from "next/link";
import type { CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { WordCard } from "@/components/words/WordCard";
import {
  buildCategoryMap,
  getCategories,
  getRecentWords,
  getTodayProgress,
} from "@/lib/data";
import { Lightbulb, PlusCircle, Play } from "lucide-react";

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
    <div className="space-y-12">
      <section className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="text-center lg:text-left">
          <div
            className="mx-auto grid h-36 w-36 place-items-center rounded-full bg-[conic-gradient(var(--primary)_var(--progress),#e2e8f0_0)] p-3 sm:h-48 sm:w-48 sm:p-4 lg:mx-0"
            style={{ "--progress": `${percent}%` } as CSSProperties}
          >
            <div className="grid h-full w-full place-items-center rounded-full bg-background">
              <div>
                <p className="text-4xl font-extrabold text-primary">{percent}%</p>
                <p className="text-xl text-foreground/80">
                  {progress.practiced}/{goal}
                </p>
              </div>
            </div>
          </div>
          <h1 className="font-display mt-10 text-3xl font-bold tracking-normal lg:text-5xl">
            Today’s Progress
          </h1>
          <p className="mx-auto mt-4 max-w-xl font-display text-lg leading-relaxed text-muted-foreground sm:text-2xl lg:mx-0">
            {progress.practiced > 0
              ? "Great pace. Keep reinforcing your vocabulary."
              : "You’re almost started. Take the first step."}
          </p>
          {progress.practiced > 0 && (
            <p className="mt-3 text-sm font-semibold text-primary">
              Correct: {progress.correct} (
              {Math.round((progress.correct / progress.practiced) * 100)}%)
            </p>
          )}
          <Button asChild className="mt-8 w-full max-w-xl lg:max-w-md" size="lg">
            <Link href="/practice">
              Start Practice
              <Play />
            </Link>
          </Button>
        </div>

        <Card className="hidden overflow-hidden bg-primary text-primary-foreground lg:block">
          <CardContent className="relative p-10">
            <div className="absolute right-0 top-0 h-40 w-40 rounded-bl-full bg-white/10" />
            <p className="text-sm font-bold opacity-85">Daily Tip</p>
            <h2 className="font-display mt-5 max-w-md text-4xl font-bold tracking-normal">
              Spaced repetition helps words stick longer
            </h2>
            <p className="mt-5 max-w-lg text-lg leading-8 opacity-85">
              Practice now skips words you answered correctly and brings back
              the ones that need a little more attention.
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="section-title">Recent Words</h2>
          <Button variant="ghost" size="sm" asChild className="text-primary">
            <Link href="/dictionary">All</Link>
          </Button>
        </div>

        {recent.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
              <p className="text-muted-foreground">No words yet</p>
              <Button asChild>
                <Link href="/add">
                  <PlusCircle />
                  Add Your First Word
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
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

      <Card className="bg-secondary text-primary lg:hidden">
        <CardContent className="flex gap-5 p-7">
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-primary/10">
            <Lightbulb className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Daily Tip</h2>
            <p className="mt-2 leading-7">
              Review difficult words more often: practice keeps words where you
              made mistakes.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
