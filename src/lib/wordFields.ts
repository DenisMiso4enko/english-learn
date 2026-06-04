/** Separators: hyphen, en-dash, em-dash with surrounding spaces */
export const WORD_FIELD_SEP = /\s+[-—–]\s+/;

/** English letters in a segment — used to detect example sentences merged into translation */
function looksLikeEnglishExample(text: string): boolean {
  return /[a-zA-Z]{3,}/.test(text);
}

/**
 * Splits translation when example was stored in the same field
 * (e.g. "по всему миру — This app is used around the globe.").
 */
export function splitTranslationAndExample(translation: string): {
  translation: string;
  example?: string;
} {
  const trimmed = translation.trim();
  if (!trimmed || !WORD_FIELD_SEP.test(trimmed)) {
    return { translation: trimmed };
  }

  const parts = trimmed.split(WORD_FIELD_SEP).map((p) => p.trim()).filter(Boolean);
  if (parts.length < 2) return { translation: trimmed };

  if (parts.length >= 3) {
    const tail = parts.slice(1);
    if (tail.some(looksLikeEnglishExample)) {
      return {
        translation: parts[0],
        example: tail.join(" - "),
      };
    }
    return { translation: trimmed };
  }

  const [first, second] = parts;
  if (looksLikeEnglishExample(second) && !looksLikeEnglishExample(first)) {
    return { translation: first, example: second };
  }

  return { translation: trimmed };
}

/** Translation text for practice UI — never includes example sentences */
export function practiceTranslation(
  translation: string,
  example?: string | null,
): string {
  if (example?.trim()) return translation.trim();
  return splitTranslationAndExample(translation).translation;
}
