"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WordCard } from "@/components/words/WordCard";
import type { Category, Word } from "@/types";
import { Plus, Search, SlidersHorizontal } from "lucide-react";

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
    <div className="space-y-9">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="page-title">Dictionary</h1>
          <p className="mt-2 text-base text-muted-foreground sm:text-lg">
          {words.length} {words.length === 1 ? "word" : "words"}
          </p>
        </div>
        <Button size="icon" variant="secondary" className="mt-2 xl:hidden">
          <SlidersHorizontal />
        </Button>
      </header>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground sm:left-5 sm:h-6 sm:w-6" />
        <Input
          placeholder="Search words..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-14 rounded-2xl pl-12 text-base shadow-[0_10px_30px_rgba(0,75,227,0.04)] sm:h-16 sm:rounded-3xl sm:pl-14 sm:text-lg"
        />
      </div>

      <div className="flex gap-4 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          onClick={() => setActiveCategory("all")}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition-colors sm:px-6 sm:py-2.5 sm:text-base ${
            activeCategory === "all"
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-secondary-foreground"
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition-colors sm:px-6 sm:py-2.5 sm:text-base ${
              activeCategory === cat.id
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {words.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <p className="text-muted-foreground">Your dictionary is empty</p>
          <Button asChild>
            <Link href="/add">
              <Plus />
              Add Your First Word
            </Link>
          </Button>
        </div>
      ) : filtered.length === 0 ? (
        <p className="py-16 text-center text-muted-foreground">No words found</p>
      ) : activeCategory === "all" ? (
        <div className="space-y-8">
          {Array.from(grouped.entries()).map(([catId, catWords]) => (
          <section key={catId} className="space-y-5">
            <h2 className="font-bold text-primary">
              {categoryMap[catId]}
            </h2>
            <div className="grid gap-5">
              {catWords.map((word) => (
                <WordCard
                  key={word.id}
                  word={word}
                  categoryName={categoryMap[word.categoryId]}
                />
              ))}
            </div>
          </section>
          ))}
        </div>
      ) : (
        <div className="grid gap-5">
          {filtered.map((word) => (
            <WordCard
              key={word.id}
              word={word}
              categoryName={categoryMap[word.categoryId]}
            />
          ))}
        </div>
      )}

      <Button
        asChild
        size="lg"
        className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom,0px))] right-4 z-40 h-14 px-5 text-base shadow-lg xl:hidden sm:right-6 sm:h-16 sm:px-7"
      >
        <Link href="/add">
          <Plus />
          Add Word
        </Link>
      </Button>
    </div>
  );
}
