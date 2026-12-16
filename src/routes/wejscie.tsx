import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { checkPassword } from "@/lib/club.functions";
import { setSession } from "@/lib/session";
import { cleanLabel, cleanName } from "@/lib/text";

export const Route = createFileRoute("/wejscie")({
  ssr: false,
  validateSearch: z.object({ dokad: z.string().optional() }),
  head: () => ({ meta: [{ title: "Wejście — Zakładka" }] }),
  component: Gate,
});

/** Tylko ścieżki wewnątrz aplikacji – i nigdy z powrotem na ekran wejścia (to tworzyło pętlę). */
function safeTarget(target: string | undefined) {
  if (!target || !target.startsWith("/") || target.startsWith("//")) return "/";
  if (target === "/wejscie" || target.startsWith("/wejscie?") || target.startsWith("/wejscie/")) {
    return "/";
  }
  return target;
}

function Gate() {
  const { dokad } = Route.useSearch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await checkPassword({ data: { password } });
      if (!res.ok) {
        setError("To nie jest hasło klubu. Spróbuj jeszcze raz.");
        return;
      }
      // Czyścimy pamięć podręczną, żeby stary błąd „złe hasło” nie wylogował od razu.
      queryClient.clear();
      setSession({ password, name: cleanName(name) });
      await navigate({ href: safeTarget(dokad), replace: true });
    } catch {
      setError("Nie udało się połączyć. Sprawdź internet i spróbuj ponownie.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="font-serif text-4xl font-bold text-primary">Zakładka</p>
          <p className="mt-2 text-muted-foreground">Książki polecane w naszej grupie</p>
        </div>
        <form onSubmit={submit} className="space-y-5 rounded-2xl border bg-card p-6 shadow-soft">
          <div className="space-y-1.5">
            <Label htmlFor="password">Hasło klubu</Label>
            <Input
              id="password"
              required
              autoComplete="current-password"
              autoCapitalize="none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 text-base"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="name">Twoje imię</Label>
            <Input
              id="name"
              required
              maxLength={60}
              autoComplete="given-name"
              autoCapitalize="words"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-12 text-base"
            />
            <p className="text-xs text-muted-foreground">Tak podpiszemy książki, które dodasz.</p>
          </div>
          {error && (
            <p role="alert" className="text-sm font-semibold text-destructive">
              {error}
            </p>
          )}
          <Button
            type="submit"
            size="lg"
            className="h-12 w-full text-base"
            disabled={busy || !cleanLabel(name)}
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Wejdź
          </Button>
        </form>
      </div>
    </main>
  );
}
