import { cache } from "react";
import { unstable_cache } from "next/cache";
import {
  buildActivityMap,
  formatDateKeyInTimeZone,
  getAppTimeZone,
  getUtcBoundsForLocalDay,
} from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { CACHE_TAGS } from "@/lib/cache-tags";
import {
  serializeCategory,
  serializePracticeResult,
  serializeWord,
} from "@/lib/serialize";
import type { Category, ExportData, Word } from "@/types";

const DEFAULT_CATEGORIES = [
  { name: "Work", color: "#6366f1" },
  { name: "Travel", color: "#0ea5e9" },
  { name: "General", color: "#8b5cf6" },
];

const LEGACY_CATEGORY_NAMES = [
  { from: "Работа", to: "Work" },
  { from: "Путешествия", to: "Travel" },
  { from: "Общие", to: "General" },
];

async function needsCategoryNormalization(): Promise<boolean> {
  const legacyCount = await prisma.category.count({
    where: { name: { in: LEGACY_CATEGORY_NAMES.map((l) => l.from) } },
  });
  if (legacyCount > 0) return true;

  const categories = await prisma.category.findMany({ select: { name: true } });
  const seen = new Set<string>();
  for (const { name } of categories) {
    const key = name.trim().toLowerCase();
    if (seen.has(key)) return true;
    seen.add(key);
  }
  return false;
}

async function normalizeCategories() {
  await prisma.$transaction(
    async (tx) => {
    for (const { from, to } of LEGACY_CATEGORY_NAMES) {
      const sources = await tx.category.findMany({
        where: { name: from },
        orderBy: { createdAt: "asc" },
      });
      if (sources.length === 0) continue;

      let target = await tx.category.findFirst({
        where: { name: to },
        orderBy: { createdAt: "asc" },
      });

      let sourcesToMerge = sources;
      if (!target) {
        target = await tx.category.update({
          where: { id: sources[0].id },
          data: { name: to },
        });
        sourcesToMerge = sources.slice(1);
      }

      for (const source of sourcesToMerge) {
        await tx.word.updateMany({
          where: { categoryId: source.id },
          data: { categoryId: target.id },
        });
        await tx.appSettings.updateMany({
          where: { lastCategoryId: source.id },
          data: { lastCategoryId: target.id },
        });
        await tx.category.delete({ where: { id: source.id } });
      }
    }

    const categories = await tx.category.findMany({
      orderBy: [{ name: "asc" }, { createdAt: "asc" }],
    });
    const canonicalByName = new Map<string, string>();

    for (const category of categories) {
      const key = category.name.trim().toLowerCase();
      const canonicalId = canonicalByName.get(key);
      if (!canonicalId) {
        canonicalByName.set(key, category.id);
        continue;
      }

      await tx.word.updateMany({
        where: { categoryId: category.id },
        data: { categoryId: canonicalId },
      });
      await tx.appSettings.updateMany({
        where: { lastCategoryId: category.id },
        data: { lastCategoryId: canonicalId },
      });
      await tx.category.delete({ where: { id: category.id } });
    }
    },
    { timeout: 30_000 },
  );
}

export async function seedIfEmpty() {
  const count = await prisma.category.count();
  if (count > 0) {
    if (await needsCategoryNormalization()) {
      await normalizeCategories();
    }
    return;
  }

  const settings = await prisma.appSettings.findUnique({ where: { id: "app" } });
  if (settings?.skipDefaultSeed) {
    return;
  }

  await prisma.category.createMany({ data: DEFAULT_CATEGORIES });
  await prisma.appSettings.upsert({
    where: { id: "app" },
    create: { id: "app" },
    update: { skipDefaultSeed: false },
  });
}

export async function getOrCreateCategory(name: string) {
  const trimmed = name.trim();
  const existing = await prisma.category.findFirst({
    where: { name: { equals: trimmed, mode: "insensitive" } },
  });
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

const getRecentWordsCached = unstable_cache(
  async (limit: number) => {
    await seedIfEmpty();
    const words = await prisma.word.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return words.map(serializeWord);
  },
  ["words-recent"],
  { tags: [CACHE_TAGS.words], revalidate: 30 },
);

export const getRecentWords = cache(async (limit = 5) =>
  getRecentWordsCached(limit),
);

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
  const timeZone = getAppTimeZone();
  const now = new Date();
  const dateKey = formatDateKeyInTimeZone(now, timeZone);
  const { start, end } = getUtcBoundsForLocalDay(dateKey, timeZone);

  const results = await prisma.practiceResult.findMany({
    where: { createdAt: { gte: start, lt: end } },
  });

  return {
    date: dateKey,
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

const getPracticeResultsCached = unstable_cache(
  async () => {
    const results = await prisma.practiceResult.findMany({
      orderBy: { createdAt: "desc" },
    });
    return results.map(serializePracticeResult);
  },
  ["practice-results"],
  { tags: [CACHE_TAGS.stats], revalidate: 30 },
);

export const getPracticeResults = cache(getPracticeResultsCached);

const getActivityCached = unstable_cache(
  async () => {
    const timeZone = getAppTimeZone();
    const results = await prisma.practiceResult.findMany({
      select: { createdAt: true },
    });
    return buildActivityMap(results, (date) =>
      formatDateKeyInTimeZone(date, timeZone),
    );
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
