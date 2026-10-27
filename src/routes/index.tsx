import { createFileRoute, Link } from "@tanstack/react-router";
import { BookHeart, Bookmark, MessageCircle, Headphones, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Zakładka — klub książki dla przyjaciół" },
      { name: "description", content: "Zamknięte miejsce, w którym przyjaciele polecają sobie książki, oceniają je i prowadzą listy do przeczytania." },
      { property: "og:title", content: "Zakładka — klub książki dla przyjaciół" },
      { property: "og:description", content: "Polecajcie sobie książki, oceniajcie je i zapisujcie na później." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const features = [
  { icon: BookHeart, title: "Polecaj", text: "Dodaj książkę i napisz, dlaczego warto." },
  { icon: MessageCircle, title: "Oceniaj", text: "Gwiazdki i komentarze od znajomych." },
  { icon: Bookmark, title: "Zapisuj", text: "Twoja lista „chcę przeczytać”." },
  { icon: Headphones, title: "Znajdź", text: "Linki do Legimi, Storytel, Empik Go i innych." },
  { icon: CalendarDays, title: "Spotykaj się", text: "Kalendarz spotkań na żywo i krótki czat." },
];

function Index() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <span className="font-serif text-2xl font-bold text-primary">Zakładka</span>
        <Button asChild variant="ghost"><Link to="/auth">Zaloguj się</Link></Button>
      </header>
      <main className="mx-auto max-w-3xl px-6 pb-20 pt-16">
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-sage-deep">Prywatny klub książki</p>
          <h1 className="text-4xl font-bold leading-tight md:text-6xl">
            Najlepsze książki poleca <em className="text-primary">przyjaciółka</em>.
          </h1>
          <p className="mt-5 max-w-md text-lg text-muted-foreground">
            Miejsce tylko dla Waszej paczki — dzielcie się lekturami, oceniajcie je i nie gubcie tytułów, które chcecie przeczytać.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to="/auth" search={{ tryb: "rejestracja" }}>Mam zaproszenie</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/polka">Przejdź do półki</Link></Button>
          </div>
        </div>
      </main>
      <section className="border-t bg-card">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 py-12 sm:grid-cols-2 lg:grid-cols-5">
          {features.map((f) => (
            <div key={f.title}>
              <f.icon className="mb-3 h-7 w-7 text-primary" />
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
