import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { DifficultyBadge } from "./DifficultyBadge";
import type { Word } from "@/types";
import { Volume2 } from "lucide-react";

interface WordCardProps {
  word: Word;
  categoryName?: string;
}

export function WordCard({ word, categoryName }: WordCardProps) {
  return (
    <Link href={`/edit/${word.id}`}>
      <Card className="transition-all hover:-translate-y-0.5 hover:shadow-[0_20px_48px_rgba(0,75,227,0.08)] active:scale-[0.99]">
        <CardContent className="flex items-start gap-3 p-4 sm:items-center sm:gap-4 sm:p-6">
          {word.imageUrl && (
            <img
              src={word.imageUrl}
              alt=""
              className="h-14 w-14 shrink-0 rounded-xl object-cover sm:h-20 sm:w-20 sm:rounded-2xl"
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2 sm:gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-lg font-bold leading-snug tracking-normal sm:text-2xl">
                  {word.term}
                </p>
                <p className="mt-1 font-display text-base leading-snug text-foreground/80 sm:mt-2 sm:text-xl">
                  {word.translation}
                </p>
              </div>
              <Volume2 className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground sm:hidden" />
            </div>
            {word.example && (
              <p className="mt-3 line-clamp-2 text-sm text-muted-foreground italic">
                {word.example}
              </p>
            )}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {categoryName && (
                <span className="rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground">
                  {categoryName}
                </span>
              )}
              <DifficultyBadge difficulty={word.difficulty} />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
