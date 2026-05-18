import { revalidatePath, revalidateTag } from "next/cache";
import { CACHE_TAGS } from "./cache-tags";

export function revalidateAppData() {
  revalidateTag(CACHE_TAGS.categories, "max");
  revalidateTag(CACHE_TAGS.words, "max");
  revalidateTag(CACHE_TAGS.stats, "max");
  revalidateTag(CACHE_TAGS.settings, "max");
  revalidatePath("/");
  revalidatePath("/dictionary");
  revalidatePath("/practice");
  revalidatePath("/stats");
  revalidatePath("/add");
}

/** Во время сессии практики — только статистика, без перезагрузки страницы практики */
export function revalidateAfterPracticeAnswer() {
  revalidateTag(CACHE_TAGS.stats, "max");
  revalidatePath("/");
  revalidatePath("/stats");
}
