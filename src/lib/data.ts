import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { CACHE_TAGS } from "@/lib/cache-tags";
import {
  serializeCategory,
  serializePracticeResult,
  serializeWord,
} from "@/lib/serialize";
import type { Category, ExportData, Word } from "@/types";

const DEFAULT_CATEGORIES = [
  { name: "Работа", color: "#6366f1" },
  { name: "Путешествия", color: "#0ea5e9" },
  { name: "Общие", color: "#8b5cf6" },
];

export async function seedIfEmpty() {
  const count = await prisma.category.count();
  if (count > 0) return;
  await prisma.category.createMany({ data: DEFAULT_CATEGORIES });
  await prisma.appSettings.upsert({
    where: { id: "app" },
    create: { id: "app" },
    update: {},
  });
}

export async function getOrCreateCategory(name: string) {
  const trimmed = name.trim();
  const categories = await prisma.category.findMany();
  const existing = categories.find(
    (c) => c.name.toLowerCase() === trimmed.toLowerCase(),
  );
  if (existing) return existing;
  return prisma.category.create({ data: { name: trimmed } });
}

const getCategoriesCached = unstable_cache(
  async () => {
    await seedIfEmpty();
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
    });
    return categories.map(serializeCategory);
  },
  ["categories"],
  { tags: [CACHE_TAGS.categories], revalidate: 60 },
);

export const getCategories = cache(getCategoriesCached);

const getWordsCached = unstable_cache(
  async () => {
    await seedIfEmpty();
    const words = await prisma.word.findMany({ orderBy: { updatedAt: "desc" } });
    return words.map(serializeWord);
  },
  ["words-all"],
  { tags: [CACHE_TAGS.words], revalidate: 30 },
);

export const getWords = cache(getWordsCached);

export const getRecentWords = cache(async (limit = 5) => {
  await seedIfEmpty();
  const words = await prisma.word.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return words.map(serializeWord);
});

export const getWordById = cache(async (id: string) => {
  const word = await prisma.word.findUnique({ where: { id } });
  return word ? serializeWord(word) : null;
});

export const getSettings = cache(async () => {
  await seedIfEmpty();
  const settings = await prisma.appSettings.findUnique({ where: { id: "app" } });
  return { lastCategoryId: settings?.lastCategoryId ?? undefined };
});

export const getTodayProgress = cache(async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const results = await prisma.practiceResult.findMany({
    where: { createdAt: { gte: today, lt: tomorrow } },
  });

  return {
    date: today.toISOString().slice(0, 10),
    practiced: results.length,
    correct: results.filter((r) => r.correct).length,
  };
});

const getPracticeStatsCached = unstable_cache(
  async () => {
    const words = await prisma.word.findMany();
    const results = await prisma.practiceResult.findMany();

    return words
      .map((word) => {
        const wordResults = results.filter((r) => r.wordId === word.id);
        return {
          word: serializeWord(word),
          total: wordResults.length,
          wrong: wordResults.filter((r) => !r.correct).length,
        };
      })
      .filter((s) => s.total > 0)
      .sort((a, b) => b.wrong / b.total - a.wrong / a.total);
  },
  ["stats-by-word"],
  { tags: [CACHE_TAGS.stats], revalidate: 30 },
);

export const getPracticeStatsByWord = cache(getPracticeStatsCached);

const getActivityCached = unstable_cache(
  async () => {
    const results = await prisma.practiceResult.findMany({
      select: { createdAt: true },
    });
    const map: Record<string, number> = {};
    for (const r of results) {
      const day = r.createdAt.toISOString().slice(0, 10);
      map[day] = (map[day] ?? 0) + 1;
    }
    return map;
  },
  ["stats-activity"],
  { tags: [CACHE_TAGS.stats], revalidate: 30 },
);

export const getActivityByDate = cache(getActivityCached);

export async function exportAllData(): Promise<ExportData> {
  const [categories, words, practiceResults] = await Promise.all([
    prisma.category.findMany(),
    prisma.word.findMany(),
    prisma.practiceResult.findMany(),
  ]);

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    categories: categories.map(serializeCategory),
    words: words.map(serializeWord),
    practiceResults: practiceResults.map(serializePracticeResult),
  };
}

export function buildCategoryMap(categories: Category[]): Record<string, string> {
  return Object.fromEntries(categories.map((c) => [c.id, c.name]));
}
