"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  exportDataAction,
  importDataAction,
  importNotesAction,
} from "@/app/actions";
import type { ExportData } from "@/types";
import { Download, Upload } from "lucide-react";

export function ImportExportPanel() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [notesText, setNotesText] = useState("");
  const [notesCategory, setNotesCategory] = useState("Общие");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const handleExport = () => {
    startTransition(async () => {
      const data = await exportDataAction();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `slova-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMessage("Данные экспортированы");
    });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text) as ExportData;
      if (!data.words || !data.categories) throw new Error("Invalid format");
      startTransition(async () => {
        await importDataAction(data);
        setMessage(`Импортировано: ${data.words.length} слов`);
        router.refresh();
      });
    } catch {
      setMessage("Ошибка импорта файла");
    }
    e.target.value = "";
  };

  const handleNotesImport = () => {
    if (!notesText.trim()) return;
    startTransition(async () => {
      const count = await importNotesAction(notesText, notesCategory);
      setNotesText("");
      setMessage(`Добавлено ${count} слов из заметок`);
      router.refresh();
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Импорт и экспорт</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            variant="outline"
            className="flex-1"
            onClick={handleExport}
            disabled={pending}
          >
            <Download />
            Экспорт JSON
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => fileRef.current?.click()}
            disabled={pending}
          >
            <Upload />
            Импорт JSON
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleImportFile}
          />
        </div>

        <div className="space-y-2 border-t pt-4">
          <Label>Импорт из Заметок iPhone</Label>
          <p className="text-xs text-muted-foreground">
            Формат: одна строка — «слово — перевод» или «слово - перевод»
          </p>
          <Input
            placeholder="Папка"
            value={notesCategory}
            onChange={(e) => setNotesCategory(e.target.value)}
          />
          <Textarea
            placeholder={`hello — привет\nworld - мир`}
            value={notesText}
            onChange={(e) => setNotesText(e.target.value)}
            rows={5}
          />
          <Button
            variant="secondary"
            className="w-full"
            onClick={handleNotesImport}
            disabled={!notesText.trim() || pending}
          >
            Импортировать из текста
          </Button>
        </div>

        {message && (
          <p className="text-center text-sm text-primary">{message}</p>
        )}
      </CardContent>
    </Card>
  );
}
