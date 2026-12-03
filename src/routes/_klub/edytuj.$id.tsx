import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { BookForm } from "@/components/BookForm";
import { saveBook } from "@/lib/club.functions";
import { useBooks, useRefreshBooks } from "@/lib/queries";
import { useRequiredSession } from "@/lib/session";
import { FormSkeleton } from "@/components/PageBits";

export const Route = createFileRoute("/_klub/edytuj/$id")({
  head: () => ({ meta: [{ title: "Edytuj — Zakładka" }] }),
  component: EditBook,
});

function EditBook() {
  const { id } = Route.useParams();
  const session = useRequiredSession();
  const navigate = useNavigate();
  const refresh = useRefreshBooks();
  const { data: books, isPending } = useBooks();
  const book = books?.find((b) => b.id === id);

  return (
    <div className="mx-auto max-w-lg">
      <Link
        to="/ksiazka/$id"
        params={{ id }}
        className="-ml-2 inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Wróć do książki
      </Link>
      <h1 className="mt-3 text-2xl font-bold sm:text-3xl">Edytuj</h1>
      <div className="mt-5">
        {isPending ? (
          <FormSkeleton />
        ) : !book ? (
          <div className="py-6">
            <p>Nie ma tej książki – mogła zostać usunięta.</p>
            <Button asChild variant="outline" className="mt-4 h-11">
              <Link to="/">Wszystkie książki</Link>
            </Button>
          </div>
        ) : (
          <BookForm
            books={books ?? []}
            myName={session.name}
            initial={book}
            submitLabel="Zapisz zmiany"
            onSubmit={async (values) => {
              await saveBook({
                data: { ...values, id, password: session.password, actor: session.name },
              });
              await refresh();
              toast.success("Zapisano zmiany");
              await navigate({ to: "/ksiazka/$id", params: { id }, replace: true });
            }}
          />
        )}
      </div>
    </div>
  );
}
