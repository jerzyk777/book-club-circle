import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { initials } from "@/lib/books";
import { profilesQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/znajomi")({
  head: () => ({ meta: [{ title: "Znajomi — Zakładka" }, { name: "description", content: "Członkowie klubu książki." }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(profilesQuery),
  component: Friends,
});

function Friends() {
  const { data } = useSuspenseQuery(profilesQuery);
  return (
    <div>
      <h1 className="text-3xl font-bold">Znajomi</h1>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((p) => (
          <Link key={p.id} to="/znajomi/$id" params={{ id: p.id }} className="flex items-center gap-3 rounded-xl border bg-card p-4 hover:shadow-soft">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sage font-serif text-lg font-semibold text-primary-foreground">{initials(p.display_name)}</span>
            <div>
              <p className="font-semibold">{p.display_name}</p>
              <p className="text-xs text-muted-foreground">{p.recommendations.length} poleconych</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
