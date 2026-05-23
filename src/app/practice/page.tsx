import { getCategories, getPracticeResults, getWords } from "@/lib/data";
import { PracticeClient } from "@/components/practice/PracticeClient";

export default async function PracticePage() {
  const [words, categories, practiceResults] = await Promise.all([
    getWords(),
    getCategories(),
    getPracticeResults(),
  ]);

  return (
    <PracticeClient
      words={words}
      categories={categories}
      practiceResults={practiceResults}
    />
  );
}
