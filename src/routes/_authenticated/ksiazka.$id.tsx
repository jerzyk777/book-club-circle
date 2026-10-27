import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Bookmark, BookmarkCheck, ExternalLink, Share2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { BookCover } from "@/components/BookCard";
import { Stars, StarInput } from "@/components/Stars";
import { averageRating, parseLinks, serviceSearchLinks } from "@/lib/books";
import { whatsappShareUrl } from "@/lib/share";
import { commentsQuery, recommendationQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/ksiazka/$id")({
  head: () => ({ meta: [{ title: "Książka — Zakładka" }, { name: "description", content: "Rekomendacja, oceny i komentarze." }] }),
  loader: ({ context, params }) =>
    Promise.all([
      context.queryClient.ensureQueryData(recommendationQuery(params.id)),
      context.queryClient.ensureQueryData(commentsQuery(params.id)),
    ]),
  component: BookPage,
});

function BookPage() {
  const { id } = Route.useParams();
  const { userId } = Route.useRouteContext();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data: rec } = useSuspenseQuery(recommendationQuery(id));
  const { data: comments } = useSuspenseQuery(commentsQuery(id));
  const [rating, setRating] = useState<number | null>(null);
  const [body, setBody] = useState("");

  if (!rec) return <p>Nie znaleziono tej książki.</p>;
  const saved = rec.reading_list.some((r) => r.user_id === userId);
  const avg = averageRating(comments.map((c) => c.rating));
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["recommendation", id] });
    qc.invalidateQueries({ queryKey: ["comments", id] });
    qc.invalidateQueries({ queryKey: ["recommendations"] });
    qc.invalidateQueries({ queryKey: ["reading_list"] });
  };

  async function toggleSave() {
    const { error } = saved
      ? await supabase.from("reading_list").delete().eq("user_id", userId).eq("recommendation_id", id)
      : await supabase.from("reading_list").insert({ recommendation_id: id });
    if (error) { toast.error("Nie udało się."); return; }
    toast.success(saved ? "Usunięto z listy" : "Dodano do „chcę przeczytać”");
    refresh();
  }

  async function addComment(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    const { error } = await supabase.from("comments").insert({ recommendation_id: id, body: body.trim(), rating });
    if (error) { toast.error("Nie udało się dodać komentarza."); return; }
    setBody("");
    setRating(null);
    refresh();
  }

  async function removeRec() {
    if (!confirm("Usunąć tę rekomendację?")) return;
    await supabase.from("recommendations").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["recommendations"] });
    navigate({ to: "/polka" });
  }

  const own = parseLinks(rec.links);
  return (
    <div className="grid gap-8 md:grid-cols-[200px_1fr]">
      <div className="mx-auto w-40 md:w-full"><BookCover title={rec.title} author={rec.author} url={rec.cover_url} /></div>
      <div>
        {rec.genre && <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">{rec.genre}</span>}
        <h1 className="mt-2 text-3xl font-bold md:text-4xl">{rec.title}</h1>
        <p className="text-lg text-muted-foreground">{rec.author}</p>
        <div className="mt-2 flex items-center gap-2 text-sm"><Stars value={avg} />{avg ? `${avg} / 5` : "jeszcze bez ocen"}</div>

        <blockquote className="mt-6 border-l-4 border-primary bg-card p-4 font-serif text-lg italic">
          „{rec.why}”
          <footer className="mt-2 font-sans text-sm not-italic text-muted-foreground">
            — poleca{" "}
            {rec.profiles && <Link to="/znajomi/$id" params={{ id: rec.profiles.id }} className="font-semibold text-foreground hover:text-primary">{rec.profiles.display_name}</Link>}
          </footer>
        </blockquote>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button onClick={toggleSave} variant={saved ? "secondary" : "default"}>
            {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
            {saved ? "Na mojej liście" : "Chcę przeczytać"}
          </Button>
          <Button variant="outline" asChild>
            <a href={whatsappShareUrl(`📖 ${rec.title} — ${rec.author}\n„${rec.why}”\n${typeof window !== "undefined" ? window.location.href : ""}`)} target="_blank" rel="noreferrer"><Share2 className="h-4 w-4" />Udostępnij na WhatsAppie</a>
          </Button>
          {rec.user_id === userId && <Button variant="ghost" onClick={removeRec}><Trash2 className="h-4 w-4" />Usuń</Button>}
        </div>

        <section className="mt-8">
          <h2 className="text-xl font-semibold">Gdzie przeczytać lub posłuchać</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {own.map((l) => (
              <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-sm text-primary-foreground hover:opacity-90">
                {l.label || "Link"} <ExternalLink className="h-3 w-3" />
              </a>
            ))}
            {serviceSearchLinks(rec.title, rec.author).map((l) => (
              <a key={l.label} href={l.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-sm hover:border-primary hover:text-primary">
                Szukaj w {l.label} <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold">Oceny i komentarze ({comments.length})</h2>
          <form onSubmit={addComment} className="mt-3 space-y-2 rounded-xl border bg-card p-4">
            <StarInput value={rating} onChange={setRating} />
            <Textarea placeholder="Co o niej myślisz?" value={body} onChange={(e) => setBody(e.target.value)} rows={3} />
            <Button type="submit" size="sm">Dodaj</Button>
          </form>
          <ul className="mt-4 space-y-3">
            {comments.map((c) => (
              <li key={c.id} className="rounded-xl border p-4">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-semibold">{c.profiles?.display_name}</span>
                  <span className="flex items-center gap-2">
                    {c.rating && <Stars value={c.rating} size={13} />}
                    {c.user_id === userId && (
                      <button aria-label="Usuń komentarz" onClick={async () => { await supabase.from("comments").delete().eq("id", c.id); refresh(); }}>
                        <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                      </button>
                    )}
                  </span>
                </div>
                <p className="mt-1 whitespace-pre-wrap text-sm">{c.body}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
