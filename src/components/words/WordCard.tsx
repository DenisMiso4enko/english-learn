import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { DifficultyBadge } from "./DifficultyBadge";
import type { Word } from "@/types";

interface WordCardProps {
  word: Word;
  categoryName?: string;
}

export function WordCard({ word, categoryName }: WordCardProps) {
  return (
    <Link href={`/edit/${word.id}`}>
      <Card className="transition-shadow hover:shadow-md active:scale-[0.99]">
        <CardContent className="flex gap-3 p-4">
          {word.imageUrl && (
            <img
              src={word.imageUrl}
              alt=""
              className="h-14 w-14 shrink-0 rounded-lg object-cover"
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className="truncate text-lg font-semibold">{word.term}</p>
              <DifficultyBadge difficulty={word.difficulty} />
            </div>
            <p className="truncate text-muted-foreground">{word.translation}</p>
            {word.example && (
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground italic">
                {word.example}
              </p>
            )}
            {categoryName && (
              <p className="mt-2 text-xs text-primary">{categoryName}</p>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
