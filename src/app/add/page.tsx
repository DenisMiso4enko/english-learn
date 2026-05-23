import { WordForm } from "@/components/words/WordForm";
import { getCategories, getSettings } from "@/lib/data";

export default async function AddWordPage() {
  const [categories, settings] = await Promise.all([
    getCategories(),
    getSettings(),
  ]);

  const lastCat = categories.find((c) => c.id === settings.lastCategoryId);
  const defaultCategoryName = lastCat?.name ?? categories[0]?.name ?? "General";

  return (
    <WordForm categories={categories} defaultCategoryName={defaultCategoryName} />
  );
}
