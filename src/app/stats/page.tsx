import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImportExportPanel } from "@/components/settings/ImportExportPanel";
import { StatsCalendar } from "@/components/stats/StatsCalendar";
import { DifficultyBadge } from "@/components/words/DifficultyBadge";
import {
  buildCategoryMap,
  getActivityByDate,
  getCategories,
  getPracticeStatsByWord,
} from "@/lib/data";

export default async function StatsPage() {
  const [activityMap, worstWords, categories] = await Promise.all([
    getActivityByDate(),
    getPracticeStatsByWord(),
    getCategories(),
  ]);

  const categoryMap = buildCategoryMap(categories);
  const topWorst = worstWords.slice(0, 8);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">Статистика</h1>
        <p className="text-sm text-muted-foreground">
          Ошибки, активность и данные
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Календарь занятий</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-3">
          <StatsCalendar activityMap={activityMap} />
          <p className="text-xs text-muted-foreground">
            Точки под датами — дни с практикой
          </p>
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="font-semibold">Сложные слова</h2>
        {topWorst.length === 0 ? (
          <Card>
            <CardContent className="p-4 text-sm text-muted-foreground">
              Пока нет данных. Пройдите практику!
            </CardContent>
          </Card>
        ) : (
          topWorst.map(({ word, total, wrong }) => (
            <Card key={word.id}>
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="font-medium">{word.term}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {word.translation}
                  </p>
                  <p className="text-xs text-primary">
                    {categoryMap[word.categoryId]}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <DifficultyBadge difficulty={word.difficulty} />
                  <p className="mt-1 text-sm font-medium text-rose-600">
                    {wrong}/{total} ошибок
                  </p>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </section>

      <ImportExportPanel />
    </div>
  );
}
