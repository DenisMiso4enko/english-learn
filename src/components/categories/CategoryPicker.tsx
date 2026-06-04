"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Category } from "@/types";

interface CategoryPickerProps {
  categories: Category[];
  value: string;
  onValueChange: (name: string) => void;
  label?: string;
}

export function CategoryPicker({
  categories,
  value,
  onValueChange,
  label = "Folder / Category",
}: CategoryPickerProps) {
  const [customCategory, setCustomCategory] = useState(false);

  const categoryOptions = useMemo(() => {
    const seen = new Set<string>();
    return categories.filter((category) => {
      const key = category.name.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [categories]);

  const useSelect = !customCategory && categoryOptions.length > 0;

  return (
    <div className="space-y-2">
      <Label className="text-base font-bold">{label}</Label>
      {useSelect ? (
        <Select value={value} onValueChange={onValueChange}>
          <SelectTrigger>
            <SelectValue placeholder="Choose a folder" />
          </SelectTrigger>
          <SelectContent>
            {categoryOptions.map((c) => (
              <SelectItem key={c.id} value={c.name}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Input
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          placeholder="New folder"
        />
      )}
      {categoryOptions.length > 0 && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setCustomCategory(!customCategory)}
        >
          {customCategory ? "Choose from list" : "Create new folder"}
        </Button>
      )}
    </div>
  );
}
