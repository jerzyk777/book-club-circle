import { useMemo, useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ChoiceField } from "@/components/ChoiceField";
import { BookCover } from "@/components/BookCover";
import type { Book } from "@/lib/club.functions";
import { prepareCover, type PreparedImage } from "@/lib/image";
import { cleanLabel, cleanName, matchExisting, uniqueSorted } from "@/lib/text";

export type BookFormValues = {
  title: string;
  author: string;
  category: string | null;
  recommendedBy: string;
  description: string | null;
  /** undefined = bez zmian, null = usuń, obiekt = nowe zdjęcie */
  cover: { base64: string; type: "image/jpeg" } | null | undefined;
};

export function BookForm({
  books,
  myName,
  initial,
  submitLabel,
  onSubmit,
}: {
  books: Book[];
  myName: string;
  initial?: Book;
  submitLabel: string;
  onSubmit: (values: BookFormValues) => Promise<void>;
}) {
  const people = useMemo(
    () => uniqueSorted([myName, ...books.map((b) => b.recommendedBy)]),
    [books, myName],
  );
  const categories = useMemo(() => uniqueSorted(books.map((b) => b.category)), [books]);

  const [title, setTitle] = useState(initial?.title ?? "");
  const [author, setAuthor] = useState(initial?.author ?? "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [recommendedBy, setRecommendedBy] = useState(
    initial?.recommendedBy ??
      people.find((p) => p.toLocaleLowerCase("pl") === myName.toLocaleLowerCase("pl")) ??
      myName,
  );
  const [description, setDescription] = useState(initial?.description ?? "");
  const [cover, setCover] = useState<PreparedImage | null | undefined>(undefined);
  const [preparing, setPreparing] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const coverPreview =
    cover === undefined ? (initial?.coverUrl ?? null) : (cover?.previewUrl ?? null);

  async function pickFile(file: File | undefined) {
    if (!file) return;
    setPreparing(true);
    try {
      setCover(await prepareCover(file));
    } catch {
      toast.error("Nie udało się wczytać tego zdjęcia. Spróbuj innego.");
    } finally {
      setPreparing(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const who = cleanName(recommendedBy);
    if (!who) {
      toast.error("Wybierz, kto poleca tę książkę.");
      return;
    }
    setBusy(true);
    try {
      await onSubmit({
        title: cleanLabel(title),
        author: cleanLabel(author),
        category: category.trim() ? matchExisting(category, categories) : null,
        recommendedBy: matchExisting(who, people),
        description: description.trim() || null,
        cover:
          cover === undefined
            ? undefined
            : cover
              ? { base64: cover.base64, type: cover.type }
              : null,
      });
    } catch {
      toast.error("Nie udało się zapisać. Sprawdź internet i spróbuj ponownie.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="title">Tytuł</Label>
        <Input
          id="title"
          required
          maxLength={300}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="h-12 text-base"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="author">Autor</Label>
        <Input
          id="author"
          required
          maxLength={300}
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          className="h-12 text-base"
        />
      </div>
      <ChoiceField
        label="Kategoria"
        options={categories}
        value={category}
        onChange={setCategory}
        emptyLabel="Bez kategorii"
        newLabel="Dopisz nową kategorię"
        newPlaceholder="np. reportaż"
      />
      <ChoiceField
        label="Kto poleca"
        required
        options={people}
        value={recommendedBy}
        onChange={setRecommendedBy}
        newLabel="Dopisz nową osobę"
        newPlaceholder="Imię osoby polecającej"
      />
      <div className="space-y-1.5">
        <Label htmlFor="description">
          Opis <span className="font-normal text-muted-foreground">(opcjonalnie)</span>
        </Label>
        <Textarea
          id="description"
          rows={5}
          maxLength={5000}
          placeholder="O czym jest, dlaczego warto…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="text-base"
        />
      </div>

      <div className="space-y-1.5">
        <span className="text-sm font-medium leading-none">
          Okładka <span className="font-normal text-muted-foreground">(opcjonalnie)</span>
        </span>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => pickFile(e.target.files?.[0])}
        />
        {coverPreview ? (
          <div className="flex items-end gap-4">
            <div className="w-24">
              <BookCover title={title} author={author} url={coverPreview} />
            </div>
            <div className="flex flex-col gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => fileRef.current?.click()}
                disabled={preparing}
              >
                Zmień zdjęcie
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="text-muted-foreground"
                onClick={() => setCover(null)}
              >
                <X className="h-4 w-4" />
                Usuń zdjęcie
              </Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={preparing}
            className="flex h-24 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-input text-sm font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            {preparing ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <ImagePlus className="h-5 w-5" />
            )}
            {preparing ? "Przygotowuję zdjęcie…" : "Dodaj zdjęcie okładki"}
          </button>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        className="h-12 w-full text-base"
        disabled={busy || preparing}
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        {busy ? "Zapisuję…" : submitLabel}
      </Button>
    </form>
  );
}
