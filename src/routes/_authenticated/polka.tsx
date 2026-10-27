import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BookCard } from "@/components/BookCard";
import { recommendationsQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/polka")({
  head: () => ({ meta: [{ title: "Półka — Zakładka" }, { name: "description", content: "Wszystkie książki polecone przez grupę." }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(recommendationsQuery),
  component: Shelf,
});

function Shelf() {
  const { data } = useSuspenseQuery(recommendationsQuery);
  const [q, setQ] = useState("");
  const [genre, setGenre] = useState<string | null>(null);
  const genres = useMemo(() => [...new Set(data.map((r) => r.genre).filter(Boolean))] as string[], [data]);
  const list = data.filter(
    (r) =>
      (!genre || r.genre === genre) &&
      `${r.title} ${r.author}`.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div>
      <h1 className="text-3xl font-bold">Wspólna półka</h1>
      <p className="mt-1 text-muted-foreground">Książki, które polecacie sobie nawzajem.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Input placeholder="Szukaj tytułu lub autora…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" />
        {genres.map((g) => (
          <Button key={g} size="sm" variant={genre === g ? "default" : "outline"} onClick={() => setGenre(genre === g ? null : g)}>
            {g}
          </Button>
        ))}
      </div>
      {data.length === 0 ? (
        <div className="mt-12 rounded-xl border border-dashed p-10 text-center">
          <p className="font-serif text-xl">Półka jest jeszcze pusta.</p>
          <Button asChild className="mt-4"><Link to="/dodaj">Poleć pierwszą książkę</Link></Button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {list.map((r) => <BookCard key={r.id} rec={r} />)}
        </div>
      )}
    </div>
  );
}
