import type {
  Category as PrismaCategory,
  PracticeResult as PrismaPracticeResult,
  Word as PrismaWord,
} from "@prisma/client";
import { splitTranslationAndExample } from "@/lib/wordFields";
import type { Category, PracticeResult, Word } from "@/types";

export function serializeCategory(c: PrismaCategory): Category {
  return {
    id: c.id,
    name: c.name,
    color: c.color ?? undefined,
    createdAt: c.createdAt.toISOString(),
  };
}

export function serializeWord(w: PrismaWord): Word {
  let translation = w.translation;
  let example = w.example ?? undefined;
  if (!example) {
    const split = splitTranslationAndExample(translation);
    translation = split.translation;
    example = split.example;
  }

  return {
    id: w.id,
    term: w.term,
    translation,
    example,
    categoryId: w.categoryId,
    difficulty: w.difficulty,
    imageUrl: w.imageUrl ?? undefined,
    createdAt: w.createdAt.toISOString(),
    updatedAt: w.updatedAt.toISOString(),
  };
}

export function serializePracticeResult(r: PrismaPracticeResult): PracticeResult {
  return {
    id: r.id,
    wordId: r.wordId,
    mode: r.mode,
    correct: r.correct,
    createdAt: r.createdAt.toISOString(),
  };
}
