import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImportExportPanel } from "@/components/settings/ImportExportPanel";
import { StatsCalendar } from "@/components/stats/StatsCalendar";
import { DifficultyBadge } from "@/components/words/DifficultyBadge";
import {
  buildCategoryMap,
  getCategories,
  getPracticeResults,
  getPracticeStatsByWord,
  getSettings,
} from "@/lib/data";
import { BookOpen, Flame, MoreHorizontal } from "lucide-react";

export default async function StatsPage() {
  const [practiceResults, worstWords, categories, settings] = await Promise.all([
    getPracticeResults(),
    getPracticeStatsByWord(),
    getCategories(),
    getSettings(),
  ]);

  const lastCat = categories.find((c) => c.id === settings.lastCategoryId);
  const defaultCategoryName =
    lastCat?.name ?? categories[0]?.name ?? "General";

  const categoryMap = buildCategoryMap(categories);
  const topWorst = worstWords.slice(0, 8);
  const totalPracticed = worstWords.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="space-y-12">
      <header>
        <h1 className="page-title text-primary lg:text-4xl">Stats</h1>
        <p className="mt-2 text-lg font-semibold text-muted-foreground">
          Mistakes, activity, and data
        </p>
      </header>

      <section className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <Card>
          <CardHeader>
            <CardTitle className="section-title">Practice Calendar</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <StatsCalendar practiceResults={practiceResults} />
            <p className="text-sm text-muted-foreground">
              Dots under dates show practice days
            </p>
          </CardContent>
        </Card>

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-1">
          {totalPracticed > 0 ? (
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="relative overflow-hidden p-8">
              <Flame className="absolute bottom-4 right-4 h-24 w-24 opacity-15" />
              <p className="font-bold">Practice Activity</p>
              <p className="mt-3 text-5xl font-extrabold">
                {practiceResults.length}
              </p>
              <p className="mt-4 text-sm font-bold opacity-90">
                total answers recorded
              </p>
            </CardContent>
          </Card>
          ) : (
          <Card className="bg-primary/10">
            <CardContent className="p-8">
              <Flame className="h-8 w-8 text-primary" />
              <p className="mt-4 font-bold">No practice yet</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Start a session after adding words
              </p>
            </CardContent>
          </Card>
          )}

          <Card className="bg-secondary">
            <CardContent className="p-8">
              <div className="flex items-start justify-between">
                <BookOpen className="h-7 w-7 text-primary" />
                <span className="text-sm font-bold text-secondary-foreground">
                  +{totalPracticed} total
                </span>
              </div>
              <p className="mt-8 text-sm font-bold text-muted-foreground">
                Words practiced
              </p>
              <p className="mt-1 text-4xl font-extrabold">
                {totalPracticed.toLocaleString("ru-RU")}
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="section-title">Difficult Words</h2>
          <MoreHorizontal className="h-6 w-6 text-muted-foreground" />
        </div>
        {topWorst.length === 0 ? (
          <Card>
            <CardContent className="p-4 text-sm text-muted-foreground">
              No data yet. Complete a practice session.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-5 lg:grid-cols-3">
            {topWorst.map(({ word, total, wrong }) => (
            <Card key={word.id}>
              <CardContent className="flex items-center justify-between gap-5 p-6 lg:block">
                <div className="min-w-0">
                  <p className="truncate text-2xl font-bold text-primary">
                    {word.term}
                  </p>
                  <p className="mt-3 truncate font-display text-lg text-foreground/80">
                    {word.translation}
                  </p>
                  <p className="mt-6 text-sm text-muted-foreground">
                    {categoryMap[word.categoryId]}
                  </p>
                </div>
                <div className="shrink-0 text-right lg:mt-4 lg:flex lg:items-center lg:justify-between">
                  <DifficultyBadge difficulty={word.difficulty} />
                  <p className="mt-2 text-sm font-bold text-destructive lg:mt-0">
                    {wrong}/{total} mistakes
                  </p>
                </div>
              </CardContent>
            </Card>
            ))}
          </div>
        )}
      </section>

      <ImportExportPanel
        categories={categories}
        defaultCategoryName={defaultCategoryName}
      />
    </div>
  );
}
