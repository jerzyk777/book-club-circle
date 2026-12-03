import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { BookCover } from "@/components/BookCover";
import type { Book } from "@/lib/club.functions";
import { useBooks } from "@/lib/queries";
import { uniqueSorted } from "@/lib/text";

export const Route = createFileRoute("/_klub/")({
  validateSearch: z.object({
    osoba: z.string().optional(),
    szukaj: z.string().optional(),
  }),
  head: () => ({ meta: [{ title: "Zakładka — polecane książki" }] }),
  component: Feed,
});

function matches(book: Book, query: string) {
  const q = query.trim().toLocaleLowerCase("pl");
  if (!q) return true;
  return `${book.title} ${book.author}`.toLocaleLowerCase("pl").includes(q);
}

function Feed() {
  const { osoba, szukaj = "" } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const { data: books, isPending, error, refetch } = useBooks();

  const people = useMemo(() => uniqueSorted((books ?? []).map((b) => b.recommendedBy)), [books]);
  const list = useMemo(
    () => (books ?? []).filter((b) => (!osoba || b.recommendedBy === osoba) && matches(b, szukaj)),
    [books, osoba, szukaj],
  );
  const filtering = !!osoba || !!szukaj.trim();

  const setSearch = (patch: { osoba?: string; szukaj?: string }) =>
    navigate({
      search: (prev) => {
        const next = { ...prev, ...patch };
        return { osoba: next.osoba || undefined, szukaj: next.szukaj || undefined };
      },
      replace: true,
    });

  return (
    <div>
      <h1 className="text-2xl font-bold sm:text-3xl">Polecane książki</h1>

      <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_14rem]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            enterKeyHint="search"
            placeholder="Szukaj tytułu lub autora"
            aria-label="Szukaj tytułu lub autora"
            value={szukaj}
            onChange={(e) => setSearch({ szukaj: e.target.value })}
            className="h-12 bg-card pl-9 text-base"
          />
        </div>
        <div className="relative">
          <select
            aria-label="Polecone przez"
            value={osoba ?? ""}
            onChange={(e) => setSearch({ osoba: e.target.value })}
            className="h-12 w-full appearance-none rounded-md border border-input bg-card px-3 pr-10 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <option value="">Polecają wszyscy</option>
            {people.map((p) => (
              <option key={p} value={p}>
                Poleca: {p}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      </div>

      {filtering && books && (
        <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
          <span>{countLabel(list.length)}</span>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-semibold text-primary hover:bg-accent"
            onClick={() => setSearch({ osoba: "", szukaj: "" })}
          >
            <X className="h-4 w-4" />
            Wyczyść
          </button>
        </div>
      )}

      <div className="mt-4">
        {isPending ? (
          <FeedSkeleton />
        ) : error ? (
          <div className="rounded-xl border border-dashed p-8 text-center">
            <p>Nie udało się wczytać książek.</p>
            <Button variant="outline" className="mt-4" onClick={() => refetch()}>
              Spróbuj ponownie
            </Button>
          </div>
        ) : books.length === 0 ? (
          <div className="rounded-xl border border-dashed p-8 text-center">
            <p className="font-serif text-xl">Jeszcze nic tu nie ma.</p>
            <p className="mt-1 text-muted-foreground">Dodaj pierwszą poleconą książkę.</p>
            <Button asChild className="mt-4 h-11">
              <Link to="/dodaj">Poleć książkę</Link>
            </Button>
          </div>
        ) : list.length === 0 ? (
          <p className="py-10 text-center text-muted-foreground">Nic nie pasuje do wyszukiwania.</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {list.map((b) => (
              <li key={b.id}>
                <BookRow book={b} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function countLabel(n: number) {
  if (n === 1) return "1 książka";
  const lastTwo = n % 100;
  const last = n % 10;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return `${n} książki`;
  return `${n} książek`;
}

function BookRow({ book }: { book: Book }) {
  const date = new Date(book.createdAt).toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "short",
  });
  return (
    <Link
      to="/ksiazka/$id"
      params={{ id: book.id }}
      className="flex h-full gap-3.5 rounded-xl border bg-card p-3 transition-colors active:bg-accent/50 hover:border-primary/40"
    >
      <div className="w-16 shrink-0">
        <BookCover title={book.title} author={book.author} url={book.coverUrl} compact />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <h2 className="font-serif text-lg font-semibold leading-snug">{book.title}</h2>
        <p className="text-sm text-muted-foreground">{book.author}</p>
        {book.description && (
          <p className="mt-1.5 line-clamp-2 text-sm text-foreground/80">{book.description}</p>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-2 text-xs text-muted-foreground">
          {book.category && (
            <span className="rounded-full bg-secondary px-2 py-0.5 font-semibold text-secondary-foreground">
              {book.category}
            </span>
          )}
          <span>
            poleca <strong className="text-foreground">{book.recommendedBy}</strong> · {date}
          </span>
        </div>
      </div>
    </Link>
  );
}

function FeedSkeleton() {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex gap-3.5 rounded-xl border bg-card p-3">
          <Skeleton className="aspect-[2/3] w-16" />
          <div className="flex-1 space-y-2 pt-1">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
