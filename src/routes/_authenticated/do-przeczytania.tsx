import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { BookCard, type RecRow } from "@/components/BookCard";
import { readingListQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/do-przeczytania")({
  head: () => ({ meta: [{ title: "Chcę przeczytać — Zakładka" }, { name: "description", content: "Twoja lista książek na później." }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(readingListQuery(context.userId)),
  component: ReadingList,
});

function ReadingList() {
  const { userId } = Route.useRouteContext();
  const { data } = useSuspenseQuery(readingListQuery(userId));
  const recs = data.map((d) => d.recommendations).filter(Boolean) as unknown as RecRow[];
  return (
    <div>
      <h1 className="text-3xl font-bold">Chcę przeczytać</h1>
      <p className="mt-1 text-muted-foreground">{recs.length} {recs.length === 1 ? "książka" : "książek"} czeka na Ciebie.</p>
      {recs.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed p-10 text-center">
          <p>Nic tu jeszcze nie ma. Zajrzyj na półkę i kliknij „Chcę przeczytać”.</p>
          <Button asChild className="mt-4"><Link to="/polka">Na półkę</Link></Button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">{recs.map((r) => <BookCard key={r.id} rec={r} />)}</div>
      )}
    </div>
  );
}
