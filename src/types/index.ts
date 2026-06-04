export type Difficulty = "easy" | "medium" | "hard";

export type PracticeMode = "quiz" | "matching" | "cards";

export interface Category {
  id: string;
  name: string;
  color?: string;
  createdAt: string;
}

export interface Word {
  id: string;
  term: string;
  translation: string;
  example?: string;
  categoryId: string;
  difficulty: Difficulty;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PracticeResult {
  id: string;
  wordId: string;
  mode: PracticeMode;
  correct: boolean;
  createdAt: string;
}

export interface DailyProgress {
  date: string;
  practiced: number;
  correct: number;
}

export interface AppSettings {
  lastCategoryId?: string;
}

export interface ExportData {
  version: 1;
  exportedAt: string;
  categories: Category[];
  words: Word[];
  practiceResults: PracticeResult[];
}
