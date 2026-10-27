import { createFileRoute, Link, Outlet, redirect } from "@tanstack/react-router";
import { BookPlus, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
    return { userId: data.user.id };
  },
  component: AppLayout,
});

const nav = [
  { to: "/polka", label: "Półka" },
  { to: "/do-przeczytania", label: "Do przeczytania" },
  { to: "/spotkania", label: "Spotkania" },
  { to: "/czat", label: "Czat" },
  { to: "/znajomi", label: "Znajomi" },
  { to: "/profil", label: "Mój profil" },
] as const;

function AppLayout() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link to="/polka" className="font-serif text-xl font-bold text-primary">Zakładka</Link>
          <nav className="order-3 flex w-full gap-4 overflow-x-auto text-sm sm:order-none sm:w-auto">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="whitespace-nowrap py-1 text-muted-foreground hover:text-foreground"
                activeProps={{ className: "whitespace-nowrap py-1 font-semibold text-primary border-b-2 border-primary" }}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Button asChild size="sm"><Link to="/dodaj"><BookPlus className="h-4 w-4" />Poleć książkę</Link></Button>
            <Button size="icon" variant="ghost" aria-label="Wyloguj" onClick={() => supabase.auth.signOut()}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
