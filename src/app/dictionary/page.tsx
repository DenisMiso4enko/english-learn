import {
  buildCategoryMap,
  getCategories,
  getWords,
} from "@/lib/data";
import { DictionaryClient } from "@/components/dictionary/DictionaryClient";

export default async function DictionaryPage() {
  const [words, categories] = await Promise.all([
    getWords(),
    getCategories(),
  ]);

  return (
    <DictionaryClient
      words={words}
      categories={categories}
      categoryMap={buildCategoryMap(categories)}
    />
  );
}
