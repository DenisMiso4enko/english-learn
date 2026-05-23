import { notFound } from "next/navigation";
import { WordForm } from "@/components/words/WordForm";
import {
  buildCategoryMap,
  getCategories,
  getWordById,
} from "@/lib/data";

export default async function EditWordPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [word, categories] = await Promise.all([
    getWordById(id),
    getCategories(),
  ]);

  if (!word) notFound();

  const categoryMap = buildCategoryMap(categories);

  return (
    <WordForm
      word={word}
      categories={categories}
      defaultCategoryName={categoryMap[word.categoryId] ?? "General"}
    />
  );
}
