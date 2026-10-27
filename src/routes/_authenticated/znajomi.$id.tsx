import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { BookCard, type RecRow } from "@/components/BookCard";
import { initials } from "@/lib/books";
import { profileQuery, readingListQuery, recommendationsQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/znajomi/$id")({
  head: () => ({ meta: [{ title: "Profil — Zakładka" }, { name: "description", content: "Polecenia i lista do przeczytania znajomego." }] }),
  loader: ({ context, params }) =>
    Promise.all([
      context.queryClient.ensureQueryData(profileQuery(params.id)),
      context.queryClient.ensureQueryData(recommendationsQuery),
      context.queryClient.ensureQueryData(readingListQuery(params.id)),
    ]),
  component: FriendPage,
});

function FriendPage() {
  const { id } = Route.useParams();
  const { data: p } = useSuspenseQuery(profileQuery(id));
  const { data: recs } = useSuspenseQuery(recommendationsQuery);
  const { data: list } = useSuspenseQuery(readingListQuery(id));
  if (!p) return <p>Nie znaleziono osoby.</p>;
  const mine = recs.filter((r) => r.user_id === id);
  const wants = list.map((l) => l.recommendations).filter(Boolean) as unknown as RecRow[];
  return (
    <div>
      <div className="flex items-center gap-4">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-sage font-serif text-2xl font-semibold text-primary-foreground">{initials(p.display_name)}</span>
        <div>
          <h1 className="text-3xl font-bold">{p.display_name}</h1>
          {p.favorite_genres && <p className="text-sm text-sage-deep">Lubi: {p.favorite_genres}</p>}
        </div>
      </div>
      {p.bio && <p className="mt-4 max-w-2xl text-muted-foreground">{p.bio}</p>}
      <h2 className="mt-10 text-xl font-semibold">Poleca ({mine.length})</h2>
      <div className="mt-3 grid gap-4 md:grid-cols-2">{mine.map((r) => <BookCard key={r.id} rec={r} />)}</div>
      <h2 className="mt-10 text-xl font-semibold">Chce przeczytać ({wants.length})</h2>
      <div className="mt-3 grid gap-4 md:grid-cols-2">{wants.map((r) => <BookCard key={r.id} rec={r} />)}</div>
    </div>
  );
}
