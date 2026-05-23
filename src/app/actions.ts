"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getOrCreateCategory } from "@/lib/data";
import { revalidateAfterPracticeAnswer, revalidateAppData } from "@/lib/revalidate";
import type { Difficulty, ExportData, PracticeMode } from "@/types";

export async function saveWordAction(input: {
  id?: string;
  term: string;
  translation: string;
  example?: string;
  categoryName: string;
  difficulty: Difficulty;
  imageUrl?: string;
}) {
  const category = await getOrCreateCategory(input.categoryName);

  await prisma.appSettings.upsert({
    where: { id: "app" },
    create: { id: "app", lastCategoryId: category.id },
    update: { lastCategoryId: category.id },
  });

  if (input.id) {
    await prisma.word.update({
      where: { id: input.id },
      data: {
        term: input.term.trim(),
        translation: input.translation.trim(),
        example: input.example?.trim() || null,
        categoryId: category.id,
        difficulty: input.difficulty,
        imageUrl: input.imageUrl ?? null,
      },
    });
    revalidateAppData();
    redirect("/dictionary");
  }

  await prisma.word.create({
    data: {
      term: input.term.trim(),
      translation: input.translation.trim(),
      example: input.example?.trim() || null,
      categoryId: category.id,
      difficulty: input.difficulty,
      imageUrl: input.imageUrl ?? null,
    },
  });

  revalidateAppData();
  redirect("/");
}

export async function deleteWordAction(id: string) {
  await prisma.practiceResult.deleteMany({ where: { wordId: id } });
  await prisma.word.delete({ where: { id } });
  revalidateAppData();
  redirect("/dictionary");
}

export async function clearDatabaseAction() {
  await prisma.$transaction(async (tx) => {
    await tx.practiceResult.deleteMany();
    await tx.word.deleteMany();
    await tx.category.deleteMany();
    await tx.appSettings.upsert({
      where: { id: "app" },
      create: { id: "app", lastCategoryId: null, skipDefaultSeed: true },
      update: { lastCategoryId: null, skipDefaultSeed: true },
    });
  });

  revalidateAppData();
}

export async function recordPracticeAction(
  wordId: string,
  mode: PracticeMode,
  correct: boolean,
) {
  await prisma.practiceResult.create({
    data: { wordId, mode, correct },
  });
  revalidateAfterPracticeAnswer();
}

export async function importDataAction(data: ExportData) {
  await prisma.$transaction(async (tx) => {
    await tx.practiceResult.deleteMany();
    await tx.word.deleteMany();
    await tx.category.deleteMany();

    if (data.categories.length) {
      await tx.category.createMany({
        data: data.categories.map((cat) => ({
          id: cat.id,
          name: cat.name,
          color: cat.color ?? null,
          createdAt: new Date(cat.createdAt),
        })),
      });
    }

    if (data.words.length) {
      await tx.word.createMany({
        data: data.words.map((w) => ({
          id: w.id,
          term: w.term,
          translation: w.translation,
          example: w.example ?? null,
          categoryId: w.categoryId,
          difficulty: w.difficulty,
          imageUrl: w.imageUrl ?? null,
          createdAt: new Date(w.createdAt),
          updatedAt: new Date(w.updatedAt),
        })),
      });
    }

    if (data.practiceResults.length) {
      await tx.practiceResult.createMany({
        data: data.practiceResults.map((r) => ({
          id: r.id,
          wordId: r.wordId,
          mode: r.mode,
          correct: r.correct,
          createdAt: new Date(r.createdAt),
        })),
      });
    }
  });

  await prisma.appSettings.upsert({
    where: { id: "app" },
    create: { id: "app", skipDefaultSeed: false },
    update: { skipDefaultSeed: false },
  });

  revalidateAppData();
}

export async function importNotesAction(text: string, categoryName: string) {
  const lines = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  let count = 0;
  for (const line of lines) {
    const match = line.match(/^(.+?)\s*[—\-–:]\s*(.+)$/);
    let term: string | null = null;
    let translation: string | null = null;

    if (match) {
      term = match[1].trim();
      translation = match[2].trim();
    } else {
      const parts = line.split(/\s{2,}|\t/);
      if (parts.length >= 2) {
        term = parts[0].trim();
        translation = parts.slice(1).join(" ").trim();
      }
    }

    if (!term || !translation) continue;

    const category = await getOrCreateCategory(categoryName);
    await prisma.word.create({
      data: { term, translation, categoryId: category.id, difficulty: "medium" },
    });
    count++;
  }

  revalidateAppData();
  return count;
}

export async function exportDataAction(): Promise<ExportData> {
  const { exportAllData } = await import("@/lib/data");
  return exportAllData();
}
