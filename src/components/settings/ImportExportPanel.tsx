"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  clearDatabaseAction,
  exportDataAction,
  importDataAction,
  importNotesAction,
} from "@/app/actions";
import type { ExportData } from "@/types";
import { Download, RefreshCw, Trash2, Upload } from "lucide-react";

export function ImportExportPanel() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [notesText, setNotesText] = useState("");
  const [notesCategory, setNotesCategory] = useState("General");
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
      setMessage("Data exported");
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
        setMessage(`Imported ${data.words.length} words`);
        router.refresh();
      });
    } catch {
      setMessage("Import failed");
    }
    e.target.value = "";
  };

  const handleNotesImport = () => {
    if (!notesText.trim()) return;
    startTransition(async () => {
      const count = await importNotesAction(notesText, notesCategory);
      setNotesText("");
      setMessage(`Added ${count} words from notes`);
      router.refresh();
    });
  };

  const handleClearDatabase = () => {
    if (
      !confirm(
        "Clear all words, categories, and practice history? This cannot be undone.",
      )
    ) {
      return;
    }

    startTransition(async () => {
      try {
        await clearDatabaseAction();
        setNotesText("");
        setMessage("Database cleared");
        router.push("/");
        router.refresh();
      } catch {
        setMessage("Failed to clear database");
      }
    });
  };

  return (
    <Card className="bg-muted/70">
      <CardHeader>
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-foreground">
            <RefreshCw className="h-7 w-7" />
          </div>
          <div>
            <CardTitle className="section-title">Data Management</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Export, import, or reset your vocabulary data
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-7">
        <div className="grid gap-4 sm:grid-cols-2">
          <Button
            variant="outline"
            className="h-16 bg-card"
            onClick={handleExport}
            disabled={pending}
          >
            <Download />
            Export JSON
          </Button>
          <Button
            variant="outline"
            className="h-16 bg-card"
            onClick={() => fileRef.current?.click()}
            disabled={pending}
          >
            <Upload />
            Import JSON
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleImportFile}
          />
        </div>

        <div className="space-y-3 rounded-3xl border border-dashed border-input p-5">
          <Label className="text-base font-bold">Import From Notes</Label>
          <p className="text-xs text-muted-foreground">
            Format: one line per word, like “word - translation”
          </p>
          <Input
            placeholder="Folder"
            value={notesCategory}
            onChange={(e) => setNotesCategory(e.target.value)}
          />
          <Textarea
            placeholder={`hello - greeting\nworld - planet`}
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
            Import Text
          </Button>
        </div>

        <div className="rounded-3xl border border-destructive/25 bg-destructive/5 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-bold text-destructive">Danger Zone</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Remove all words, folders, and practice history.
              </p>
            </div>
            <Button
              type="button"
              variant="destructive"
              onClick={handleClearDatabase}
              disabled={pending}
            >
              <Trash2 />
              Clear Database
            </Button>
          </div>
        </div>

        {message && (
          <p className="text-center text-sm text-primary">{message}</p>
        )}
      </CardContent>
    </Card>
  );
}
