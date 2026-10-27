import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { BookLink } from "@/lib/books";

export const Route = createFileRoute("/_authenticated/dodaj")({
  head: () => ({ meta: [{ title: "Poleć książkę — Zakładka" }, { name: "description", content: "Dodaj rekomendację dla grupy." }] }),
  component: AddRec,
});

function AddRec() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [f, setF] = useState({ title: "", author: "", genre: "", why: "", cover_url: "" });
  const [links, setLinks] = useState<BookLink[]>([]);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { data, error } = await supabase
      .from("recommendations")
      .insert({
        title: f.title.trim(),
        author: f.author.trim(),
        genre: f.genre.trim() || null,
        why: f.why.trim(),
        cover_url: f.cover_url.trim() || null,
        links: links.filter((l) => /^https?:\/\//.test(l.url)),
      })
      .select("id")
      .single();
    setBusy(false);
    if (error) { toast.error("Nie udało się zapisać. Spróbuj ponownie."); return; }
    await qc.invalidateQueries({ queryKey: ["recommendations"] });
    toast.success("Dodano na półkę!");
    navigate({ to: "/ksiazka/$id", params: { id: data.id } });
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-3xl font-bold">Poleć książkę</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5"><Label htmlFor="t">Tytuł</Label><Input id="t" required value={f.title} onChange={set("title")} /></div>
          <div className="space-y-1.5"><Label htmlFor="a">Autor</Label><Input id="a" required value={f.author} onChange={set("author")} /></div>
        </div>
        <div className="space-y-1.5"><Label htmlFor="g">Gatunek</Label><Input id="g" placeholder="np. reportaż, kryminał" value={f.genre} onChange={set("genre")} /></div>
        <div className="space-y-1.5"><Label htmlFor="w">Dlaczego warto?</Label><Textarea id="w" required rows={4} value={f.why} onChange={set("why")} /></div>
        <div className="space-y-1.5"><Label htmlFor="c">Link do okładki (opcjonalnie)</Label><Input id="c" type="url" value={f.cover_url} onChange={set("cover_url")} /></div>
        <div className="space-y-2">
          <Label>Gdzie znaleźć (opcjonalnie)</Label>
          <p className="text-xs text-muted-foreground">Wyszukiwanie w Legimi, Storytel, Empik Go i Audiotece dodamy automatycznie. Tu możesz wkleić konkretne linki.</p>
          {links.map((l, i) => (
            <div key={i} className="flex gap-2">
              <Input placeholder="Nazwa, np. Storytel" value={l.label} onChange={(e) => setLinks(links.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} className="w-36" />
              <Input placeholder="https://…" type="url" value={l.url} onChange={(e) => setLinks(links.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} />
              <Button type="button" size="icon" variant="ghost" aria-label="Usuń link" onClick={() => setLinks(links.filter((_, j) => j !== i))}><X className="h-4 w-4" /></Button>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={() => setLinks([...links, { label: "", url: "" }])}><Plus className="h-4 w-4" />Dodaj link</Button>
        </div>
        <Button type="submit" disabled={busy}>{busy ? "Zapisuję…" : "Dodaj na półkę"}</Button>
      </form>
    </div>
  );
}
