import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { BookCover } from "@/components/BookCover";
import { deleteBook, type Book } from "@/lib/club.functions";
import { useBooks, useRefreshBooks } from "@/lib/queries";
import { useRequiredSession } from "@/lib/session";
import { bookShareText, formatDate, whatsappShareUrl } from "@/lib/text";
import { BackLink } from "@/components/PageBits";

export const Route = createFileRoute("/_klub/ksiazka/$id")({
  validateSearch: z.object({ nowa: z.boolean().optional() }),
  head: () => ({ meta: [{ title: "Książka — Zakładka" }] }),
  component: BookPage,
});

function BookPage() {
  const { id } = Route.useParams();
  const { nowa } = Route.useSearch();
  const { data: books, isPending, error, refetch } = useBooks();

  if (isPending) return <BookSkeleton />;
  if (error) {
    return (
      <div className="py-10 text-center">
        <p>Nie udało się wczytać książki.</p>
        <Button variant="outline" className="mt-4" onClick={() => refetch()}>
          Spróbuj ponownie
        </Button>
      </div>
    );
  }
  const book = books.find((b) => b.id === id);
  if (!book) {
    return (
      <div className="py-10 text-center">
        <p className="font-serif text-xl">Nie ma tej książki.</p>
        <p className="mt-1 text-muted-foreground">Mogła zostać usunięta z listy.</p>
        <Button asChild variant="outline" className="mt-4 h-11">
          <Link to="/">Wszystkie książki</Link>
        </Button>
      </div>
    );
  }
  return <BookDetails book={book} justAdded={!!nowa} />;
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2c.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}

function BookDetails({ book, justAdded }: { book: Book; justAdded: boolean }) {
  const session = useRequiredSession();
  const navigate = useNavigate();
  const refresh = useRefreshBooks();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const shareUrl = whatsappShareUrl(
    bookShareText(book, `${window.location.origin}/ksiazka/${book.id}`),
  );

  async function remove() {
    setDeleting(true);
    try {
      await deleteBook({ data: { password: session.password, actor: session.name, id: book.id } });
      await refresh();
      toast.success("Usunięto z listy");
      await navigate({ to: "/", replace: true });
    } catch {
      toast.error("Nie udało się usunąć. Spróbuj ponownie.");
      setDeleting(false);
    }
  }

  return (
    <article>
      <BackLink />

      {justAdded && (
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-secondary p-4 text-secondary-foreground">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            <strong>Dodano!</strong> Daj znać grupie na WhatsAppie.
          </p>
        </div>
      )}

      <div className="mt-4 flex gap-4 sm:gap-6">
        <div className="w-28 shrink-0 sm:w-44">
          <BookCover title={book.title} author={book.author} url={book.coverUrl} />
        </div>
        <div className="min-w-0 flex-1">
          {book.category && (
            <span className="inline-block rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground">
              {book.category}
            </span>
          )}
          <h1 className="mt-1.5 text-2xl font-bold leading-tight sm:text-4xl">{book.title}</h1>
          <p className="mt-1 text-muted-foreground sm:text-lg">{book.author}</p>
          <p className="mt-3 text-sm">
            Poleca{" "}
            <Link
              to="/"
              search={{ osoba: book.recommendedBy }}
              className="font-semibold text-primary underline-offset-2 hover:underline"
            >
              {book.recommendedBy}
            </Link>
          </p>
        </div>
      </div>

      {book.description && (
        <p className="mt-5 whitespace-pre-wrap leading-relaxed">{book.description}</p>
      )}

      <p className="mt-5 text-xs text-muted-foreground">
        Dodane przez {book.createdBy}, {formatDate(book.createdAt)}
      </p>

      <div className="mt-5 space-y-3">
        <Button
          asChild
          size="lg"
          className="h-12 w-full bg-[#1f9d55] text-base text-white hover:bg-[#1a8a4a] sm:w-auto"
        >
          <a href={shareUrl} target="_blank" rel="noreferrer">
            <WhatsAppIcon className="h-5 w-5" />
            Udostępnij na WhatsAppie
          </a>
        </Button>
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <Button asChild variant="outline" className="h-11">
            <Link to="/edytuj/$id" params={{ id: book.id }}>
              <Pencil className="h-4 w-4" />
              Edytuj
            </Link>
          </Button>
          <Button
            variant="outline"
            className="h-11 text-destructive hover:text-destructive"
            onClick={() => setConfirmOpen(true)}
          >
            <Trash2 className="h-4 w-4" />
            Usuń
          </Button>
        </div>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent className="max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Usunąć „{book.title}”?</AlertDialogTitle>
            <AlertDialogDescription>Książka zniknie z listy dla wszystkich.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-11">Anuluj</AlertDialogCancel>
            <AlertDialogAction
              className="h-11 bg-destructive text-white hover:bg-destructive/90"
              disabled={deleting}
              onClick={(e) => {
                e.preventDefault();
                remove();
              }}
            >
              Usuń
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
  );
}

function BookSkeleton() {
  return (
    <div className="mt-10 flex gap-4">
      <Skeleton className="aspect-[2/3] w-28" />
      <div className="flex-1 space-y-3">
        <Skeleton className="h-7 w-3/4" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    </div>
  );
}
