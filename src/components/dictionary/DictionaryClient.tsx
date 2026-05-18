"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { WordCard } from "@/components/words/WordCard";
import type { Category, Word } from "@/types";
import { Search } from "lucide-react";

interface DictionaryClientProps {
  words: Word[];
  categories: Category[];
  categoryMap: Record<string, string>;
}

export function DictionaryClient({
  words,
  categories,
  categoryMap,
}: DictionaryClientProps) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | "all">("all");

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return words.filter((w) => {
      const matchCat =
        activeCategory === "all" || w.categoryId === activeCategory;
      const matchSearch =
        !q ||
        w.term.toLowerCase().includes(q) ||
        w.translation.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [words, search, activeCategory]);

  const grouped = useMemo(() => {
    const map = new Map<string, Word[]>();
    for (const word of filtered) {
      const list = map.get(word.categoryId) ?? [];
      list.push(word);
      map.set(word.categoryId, list);
    }
    return map;
  }, [filtered]);

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold">Словарь</h1>
        <p className="text-sm text-muted-foreground">
          {words.length} {words.length === 1 ? "слово" : "слов"}
        </p>
      </header>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Поиск..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          onClick={() => setActiveCategory("all")}
          className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
            activeCategory === "all"
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-secondary-foreground"
          }`}
        >
          Все
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
              activeCategory === cat.id
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">Ничего не найдено</p>
      ) : activeCategory === "all" ? (
        Array.from(grouped.entries()).map(([catId, catWords]) => (
          <section key={catId} className="space-y-2">
            <h2 className="text-sm font-semibold text-primary">
              {categoryMap[catId]}
            </h2>
            <div className="space-y-2">
              {catWords.map((word) => (
                <WordCard key={word.id} word={word} />
              ))}
            </div>
          </section>
        ))
      ) : (
        <div className="space-y-2">
          {filtered.map((word) => (
            <WordCard key={word.id} word={word} />
          ))}
        </div>
      )}
    </div>
  );
}
