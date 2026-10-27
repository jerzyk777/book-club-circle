import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Search = { tryb?: "rejestracja" };

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): Search => (s["tryb"] === "rejestracja" ? { tryb: "rejestracja" } : {}),
  head: () => ({
    meta: [
      { title: "Logowanie — Zakładka" },
      { name: "description", content: "Zaloguj się lub dołącz do klubu książki z kodem zaproszenia." },
      { property: "og:title", content: "Logowanie — Zakładka" },
      { property: "og:description", content: "Dołącz do klubu książki z kodem zaproszenia." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { tryb } = Route.useSearch();
  const [signup, setSignup] = useState(tryb === "rejestracja");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const navigate = useNavigate();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (signup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin + "/polka",
            data: { display_name: name, invite_code: code.trim().toUpperCase() },
          },
        });
        if (error) {
          toast.error(/database error/i.test(error.message) ? "Ten kod zaproszenia jest nieprawidłowy lub został już wykorzystany." : error.message);
          return;
        }
        if (data.session) navigate({ to: "/polka" });
        else setSent(true);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          toast.error("Nieprawidłowy e-mail lub hasło.");
          return;
        }
        navigate({ to: "/polka" });
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border bg-card p-8 shadow-soft">
        <Link to="/" className="font-serif text-2xl font-bold text-primary">Zakładka</Link>
        {sent ? (
          <div className="mt-6 space-y-2">
            <h1 className="text-2xl font-semibold">Sprawdź skrzynkę</h1>
            <p className="text-sm text-muted-foreground">Wysłaliśmy link potwierdzający na {email}. Kliknij go, aby wejść do klubu.</p>
          </div>
        ) : (
          <>
            <h1 className="mt-6 text-2xl font-semibold">{signup ? "Dołącz do klubu" : "Witaj z powrotem"}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {signup ? "Potrzebujesz kodu zaproszenia od kogoś z grupy." : "Zaloguj się, by zajrzeć na półkę."}
            </p>
            <form onSubmit={submit} className="mt-6 space-y-4">
              {signup && (
                <>
                  <div className="space-y-1.5">
                    <Label htmlFor="code">Kod zaproszenia</Label>
                    <Input id="code" required value={code} onChange={(e) => setCode(e.target.value)} className="uppercase" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="name">Imię lub pseudonim</Label>
                    <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
                  </div>
                </>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Hasło</Label>
                <Input id="password" type="password" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <Button type="submit" className="w-full" disabled={busy}>
                {busy ? "Chwileczkę…" : signup ? "Dołącz" : "Zaloguj się"}
              </Button>
            </form>
            <button type="button" onClick={() => setSignup(!signup)} className="mt-4 w-full text-center text-sm text-muted-foreground hover:text-primary">
              {signup ? "Masz już konto? Zaloguj się" : "Masz kod zaproszenia? Załóż konto"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
