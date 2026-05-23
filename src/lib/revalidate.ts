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

/** During practice sessions, update stats without reloading the practice page. */
export function revalidateAfterPracticeAnswer() {
  revalidateTag(CACHE_TAGS.stats, "max");
  revalidatePath("/");
  revalidatePath("/stats");
}
