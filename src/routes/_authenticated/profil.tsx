import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Copy, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { meQuery, myInvitesQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/profil")({
  head: () => ({ meta: [{ title: "Mój profil — Zakładka" }, { name: "description", content: "Edytuj profil i zapraszaj znajomych." }] }),
  loader: ({ context }) =>
    Promise.all([context.queryClient.ensureQueryData(meQuery), context.queryClient.ensureQueryData(myInvitesQuery)]),
  component: Profile,
});

function newCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return "KSIAZKA-" + Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => chars[b % chars.length]).join("");
}

function Profile() {
  const qc = useQueryClient();
  const { data: me } = useSuspenseQuery(meQuery);
  const { data: invites } = useSuspenseQuery(myInvitesQuery);
  const [f, setF] = useState({ display_name: me.display_name, bio: me.bio ?? "", favorite_genres: me.favorite_genres ?? "" });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("profiles").update(f).eq("id", me.id);
    if (error) { toast.error("Nie udało się zapisać."); return; }
    toast.success("Zapisano profil");
    qc.invalidateQueries();
  }

  async function createInvite() {
    const { error } = await supabase.from("invite_codes").insert({ code: newCode(), created_by: me.id, max_uses: 1 });
    if (error) { toast.error("Nie udało się utworzyć kodu."); return; }
    qc.invalidateQueries({ queryKey: ["invites"] });
  }

  return (
    <div className="grid gap-10 md:grid-cols-2">
      <form onSubmit={save} className="space-y-4">
        <h1 className="text-3xl font-bold">Mój profil</h1>
        <p className="text-sm text-muted-foreground">{me.email}</p>
        <div className="space-y-1.5"><Label htmlFor="n">Imię lub pseudonim</Label><Input id="n" required value={f.display_name} onChange={(e) => setF({ ...f, display_name: e.target.value })} /></div>
        <div className="space-y-1.5"><Label htmlFor="g">Ulubione gatunki</Label><Input id="g" value={f.favorite_genres} onChange={(e) => setF({ ...f, favorite_genres: e.target.value })} /></div>
        <div className="space-y-1.5"><Label htmlFor="b">O mnie</Label><Textarea id="b" rows={4} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} /></div>
        <Button type="submit">Zapisz</Button>
      </form>
      <section>
        <h2 className="text-2xl font-semibold">Zaproś znajomych</h2>
        <p className="mt-1 text-sm text-muted-foreground">Każdy kod działa raz. Wyślij go np. na WhatsAppie.</p>
        <Button className="mt-4" variant="secondary" onClick={createInvite}>Utwórz kod zaproszenia</Button>
        <ul className="mt-4 space-y-2">
          {invites.map((i) => (
            <li key={i.code} className="flex items-center justify-between rounded-lg border bg-card px-3 py-2">
              <span className={`font-mono ${i.uses >= i.max_uses ? "text-muted-foreground line-through" : ""}`}>{i.code}</span>
              <span className="flex gap-1">
                <Button size="icon" variant="ghost" aria-label="Kopiuj" onClick={() => { navigator.clipboard.writeText(i.code); toast.success("Skopiowano"); }}><Copy className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" aria-label="Usuń" onClick={async () => { await supabase.from("invite_codes").delete().eq("code", i.code); qc.invalidateQueries({ queryKey: ["invites"] }); }}><Trash2 className="h-4 w-4" /></Button>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
