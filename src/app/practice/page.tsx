import { getCategories, getWords } from "@/lib/data";
import { PracticeClient } from "@/components/practice/PracticeClient";

export default async function PracticePage() {
  const [words, categories] = await Promise.all([
    getWords(),
    getCategories(),
  ]);

  return <PracticeClient words={words} categories={categories} />;
}
