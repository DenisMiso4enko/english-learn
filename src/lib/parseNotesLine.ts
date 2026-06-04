import { WORD_FIELD_SEP } from "@/lib/wordFields";

export type ParsedNoteLine = {
  term: string;
  translation: string;
  example?: string;
};

export function parseNotesLine(line: string): ParsedNoteLine | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  if (WORD_FIELD_SEP.test(trimmed)) {
    const parts = trimmed.split(WORD_FIELD_SEP).map((p) => p.trim());
    if (parts.length >= 3 && parts[0] && parts[1]) {
      const example = parts.slice(2).join(" - ").trim();
      return {
        term: parts[0],
        translation: parts[1],
        ...(example ? { example } : {}),
      };
    }
    if (parts.length === 2 && parts[0] && parts[1]) {
      return { term: parts[0], translation: parts[1] };
    }
  }

  const tabParts = trimmed.split(/\s{2,}|\t/);
  if (tabParts.length >= 2) {
    const term = tabParts[0].trim();
    const translation = tabParts.slice(1).join(" ").trim();
    if (term && translation) return { term, translation };
  }

  return null;
}

export function parseNotesText(text: string): ParsedNoteLine[] {
  return text
    .split(/\n+/)
    .map(parseNotesLine)
    .filter((p): p is ParsedNoteLine => p !== null);
}
