"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CategoryPicker } from "@/components/categories/CategoryPicker";
import {
  deleteWordAction,
  importNotesAction,
  saveWordAction,
} from "@/app/actions";
import type { Category, Difficulty, Word } from "@/types";
import { Flag, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

const difficulties: { value: Difficulty; label: string; color: string }[] = [
  { value: "easy", label: "Easy", color: "text-emerald-600" },
  { value: "medium", label: "Medium", color: "text-amber-600" },
  { value: "hard", label: "Hard", color: "text-rose-600" },
];

interface WordFormProps {
  categories: Category[];
  word?: Word;
  defaultCategoryName: string;
}

export function WordForm({ categories, word, defaultCategoryName }: WordFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const isEdit = Boolean(word);
  const [bulkText, setBulkText] = useState("");

  const [term, setTerm] = useState(word?.term ?? "");
  const [translation, setTranslation] = useState(word?.translation ?? "");
  const [example, setExample] = useState(word?.example ?? "");
  const [categoryName, setCategoryName] = useState(defaultCategoryName);
  const [difficulty, setDifficulty] = useState<Difficulty>(
    word?.difficulty ?? "medium",
  );
  const [imageUrl, setImageUrl] = useState<string | undefined>(word?.imageUrl);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImageUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!term.trim() || !translation.trim() || !categoryName.trim()) return;

    startTransition(async () => {
      await saveWordAction({
        id: word?.id,
        term,
        translation,
        example,
        categoryName,
        difficulty,
        imageUrl,
      });
    });
  };

  const handleDelete = () => {
    if (!word || !confirm("Delete this word? This cannot be undone.")) return;
    startTransition(async () => {
      await deleteWordAction(word.id);
    });
  };

  const handleBulkImport = () => {
    if (!bulkText.trim() || !categoryName.trim()) return;
    startTransition(async () => {
      try {
        const count = await importNotesAction(bulkText, categoryName);
        if (count > 0) {
          setBulkText("");
          router.push("/dictionary");
        }
      } catch {
        // importNotesAction failed (e.g. DB connection); stay on form
      }
    });
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 sm:space-y-8">
      <header>
        <h1 className="page-title">
          {isEdit ? "Edit Word" : "New Word"}
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          {isEdit ? "Update this dictionary card" : "Add a word to your collection"}
        </p>
      </header>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardContent className="space-y-6 p-7">
        <div className="space-y-2">
          <Label htmlFor="term" className="text-base font-bold">Word</Label>
          <Input
            id="term"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="apple"
            required
            autoFocus
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="translation" className="text-base font-bold">
            Translation
          </Label>
          <Input
            id="translation"
            value={translation}
            onChange={(e) => setTranslation(e.target.value)}
            placeholder="apple"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="example" className="text-base font-bold">
            Example Sentence
          </Label>
          <Textarea
            id="example"
            value={example}
            onChange={(e) => setExample(e.target.value)}
            placeholder="I eat an apple every day."
            rows={2}
          />
        </div>

        <CategoryPicker
          categories={categories}
          value={categoryName}
          onValueChange={setCategoryName}
        />

        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-base font-bold">
            <Flag className="h-4 w-4" />
            Difficulty
          </Label>
          <div className="grid gap-3 sm:grid-cols-3">
            {difficulties.map((d) => (
              <button
                key={d.value}
                type="button"
                onClick={() => setDifficulty(d.value)}
                className={cn(
                  "rounded-2xl border py-4 text-sm font-bold transition-all",
                  difficulty === d.value
                    ? "border-primary bg-primary/10 ring-2 ring-primary/20"
                    : "border-input hover:bg-accent",
                  d.color,
                )}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="image" className="text-base font-bold">
            Image
          </Label>
          <Input id="image" type="file" accept="image/*" onChange={handleImage} />
          {imageUrl && (
            <img
              src={imageUrl}
              alt=""
              className="h-24 w-24 rounded-lg object-cover"
            />
          )}
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={pending}>
          {pending ? "Saving..." : isEdit ? "Save Changes" : "Add Word"}
        </Button>

        {isEdit && (
          <div className="rounded-3xl border border-destructive/25 bg-destructive/5 p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-bold text-destructive">Delete Word</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Remove this word and its practice history.
                </p>
              </div>
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={pending}
              >
                <Trash2 />
                Delete
              </Button>
            </div>
          </div>
        )}
          </CardContent>
        </Card>
      </form>

      {!isEdit && (
        <Card>
          <CardContent className="space-y-4 p-7">
            <div>
              <h2 className="text-lg font-bold">Add Several Words</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                One line per word: <span className="font-medium">word - translation</span> or{" "}
                <span className="font-medium">word - translation - example</span>. Example is
                optional. Uses the folder selected above.
              </p>
            </div>
            <Textarea
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={`run - бежать\nbook - книга - I read a book every evening.`}
              rows={6}
            />
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              disabled={!bulkText.trim() || !categoryName.trim() || pending}
              onClick={handleBulkImport}
            >
              {pending ? "Adding..." : "Add All Lines"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
