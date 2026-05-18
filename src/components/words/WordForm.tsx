"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  deleteWordAction,
  saveWordAction,
} from "@/app/actions";
import type { Category, Difficulty, Word } from "@/types";
import { Flag, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

const difficulties: { value: Difficulty; label: string; color: string }[] = [
  { value: "easy", label: "Лёгкое", color: "text-emerald-600" },
  { value: "medium", label: "Среднее", color: "text-amber-600" },
  { value: "hard", label: "Сложное", color: "text-rose-600" },
];

interface WordFormProps {
  categories: Category[];
  word?: Word;
  defaultCategoryName: string;
}

export function WordForm({ categories, word, defaultCategoryName }: WordFormProps) {
  const [pending, startTransition] = useTransition();
  const isEdit = Boolean(word);

  const [term, setTerm] = useState(word?.term ?? "");
  const [translation, setTranslation] = useState(word?.translation ?? "");
  const [example, setExample] = useState(word?.example ?? "");
  const [categoryName, setCategoryName] = useState(defaultCategoryName);
  const [customCategory, setCustomCategory] = useState(false);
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
    if (!word || !confirm("Удалить это слово?")) return;
    startTransition(async () => {
      await deleteWordAction(word.id);
    });
  };

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold">
          {isEdit ? "Редактировать" : "Новое слово"}
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="term">Слово (англ.)</Label>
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
          <Label htmlFor="translation">Перевод</Label>
          <Input
            id="translation"
            value={translation}
            onChange={(e) => setTranslation(e.target.value)}
            placeholder="яблоко"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="example">Пример в предложении (опционально)</Label>
          <Textarea
            id="example"
            value={example}
            onChange={(e) => setExample(e.target.value)}
            placeholder="I eat an apple every day."
            rows={2}
          />
        </div>

        <div className="space-y-2">
          <Label>Папка / категория</Label>
          {customCategory ? (
            <Input
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              placeholder="Новая папка"
            />
          ) : (
            <Select value={categoryName} onValueChange={setCategoryName}>
              <SelectTrigger>
                <SelectValue placeholder="Выберите папку" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.name}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setCustomCategory(!customCategory)}
          >
            {customCategory ? "Выбрать из списка" : "Ввести новую папку"}
          </Button>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <Flag className="h-4 w-4" />
            Сложность
          </Label>
          <div className="flex gap-2">
            {difficulties.map((d) => (
              <button
                key={d.value}
                type="button"
                onClick={() => setDifficulty(d.value)}
                className={cn(
                  "flex-1 rounded-lg border py-2 text-sm font-medium transition-all",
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
          <Label htmlFor="image">Картинка (опционально)</Label>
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
          {pending ? "Сохранение..." : isEdit ? "Сохранить" : "Добавить слово"}
        </Button>

        {isEdit && (
          <Button
            type="button"
            variant="destructive"
            className="w-full"
            onClick={handleDelete}
            disabled={pending}
          >
            <Trash2 />
            Удалить слово
          </Button>
        )}
      </form>
    </div>
  );
}
