import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BackLink, FormSkeleton } from "@/components/PageBits";
import { BookForm } from "@/components/BookForm";
import { saveBook } from "@/lib/club.functions";
import { useBooks, useRefreshBooks } from "@/lib/queries";
import { useRequiredSession } from "@/lib/session";

export const Route = createFileRoute("/_klub/dodaj")({
  head: () => ({ meta: [{ title: "Poleć książkę — Zakładka" }] }),
  component: AddBook,
});

function AddBook() {
  const session = useRequiredSession();
  const navigate = useNavigate();
  const refresh = useRefreshBooks();
  const { data: books, isPending } = useBooks();

  return (
    <div className="mx-auto max-w-lg">
      <BackLink />
      <h1 className="mt-3 text-2xl font-bold sm:text-3xl">Poleć książkę</h1>
      <div className="mt-5">
        {isPending ? (
          <FormSkeleton />
        ) : (
          <BookForm
            books={books ?? []}
            myName={session.name}
            submitLabel="Dodaj książkę"
            onSubmit={async (values) => {
              const { id } = await saveBook({
                data: { ...values, password: session.password, actor: session.name },
              });
              await refresh();
              await navigate({
                to: "/ksiazka/$id",
                params: { id },
                search: { nowa: true },
                replace: true,
              });
            }}
          />
        )}
      </div>
    </div>
  );
}
