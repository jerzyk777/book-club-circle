import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { CalendarPlus, MapPin, Share2, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { recommendationsQuery } from "@/lib/queries";
import { whatsappShareUrl } from "@/lib/share";

const meetingsQuery = queryOptions({
  queryKey: ["meetings"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("meetings")
      .select("*, profiles!meetings_user_id_fkey(display_name), recommendations(id, title, author), meeting_attendees(user_id, profiles(display_name))")
      .order("starts_at");
    if (error) throw error;
    return data;
  },
});

export const Route = createFileRoute("/_authenticated/spotkania")({
  head: () => ({ meta: [{ title: "Spotkania — Zakładka" }, { name: "description", content: "Kalendarz spotkań klubu na żywo." }] }),
  loader: ({ context }) =>
    Promise.all([context.queryClient.ensureQueryData(meetingsQuery), context.queryClient.ensureQueryData(recommendationsQuery)]),
  component: Meetings,
});

const fmt = (d: string) =>
  new Date(d).toLocaleString("pl-PL", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

function Meetings() {
  const { userId } = Route.useRouteContext();
  const qc = useQueryClient();
  const { data } = useSuspenseQuery(meetingsQuery);
  const { data: recs } = useSuspenseQuery(recommendationsQuery);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ title: "", starts_at: "", place: "", notes: "", recommendation_id: "" });
  const now = Date.now();
  const upcoming = data.filter((m) => new Date(m.starts_at).getTime() >= now - 3 * 3600_000);
  const past = data.filter((m) => new Date(m.starts_at).getTime() < now - 3 * 3600_000).reverse();
  const refresh = () => qc.invalidateQueries({ queryKey: ["meetings"] });

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const { data: m, error } = await supabase
      .from("meetings")
      .insert({
        title: f.title.trim(),
        starts_at: new Date(f.starts_at).toISOString(),
        place: f.place.trim() || null,
        notes: f.notes.trim() || null,
        recommendation_id: f.recommendation_id || null,
      })
      .select("id")
      .single();
    if (error) { toast.error("Nie udało się zapisać spotkania."); return; }
    await supabase.from("meeting_attendees").insert({ meeting_id: m.id });
    setF({ title: "", starts_at: "", place: "", notes: "", recommendation_id: "" });
    setOpen(false);
    refresh();
  }

  async function toggle(id: string, going: boolean) {
    const { error } = going
      ? await supabase.from("meeting_attendees").delete().eq("meeting_id", id).eq("user_id", userId)
      : await supabase.from("meeting_attendees").insert({ meeting_id: id });
    if (error) { toast.error("Nie udało się."); return; }
    refresh();
  }

  const Card = ({ m }: { m: (typeof data)[number] }) => {
    const going = m.meeting_attendees.some((a) => a.user_id === userId);
    const d = new Date(m.starts_at);
    const share = `📚 ${m.title}\n🗓 ${fmt(m.starts_at)}${m.place ? `\n📍 ${m.place}` : ""}${m.recommendations ? `\n📖 ${m.recommendations.title} — ${m.recommendations.author}` : ""}`;
    return (
      <li className="flex gap-4 rounded-xl border bg-card p-4">
        <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-lg bg-secondary py-2 text-secondary-foreground">
          <span className="font-serif text-2xl font-bold">{d.getDate()}</span>
          <span className="text-xs uppercase">{d.toLocaleString("pl-PL", { month: "short" })}</span>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-serif text-lg font-semibold">{m.title}</h3>
          <p className="text-sm capitalize text-muted-foreground">{fmt(m.starts_at)}</p>
          {m.place && <p className="mt-1 flex items-center gap-1 text-sm"><MapPin className="h-3.5 w-3.5" />{m.place}</p>}
          {m.recommendations && (
            <p className="mt-1 text-sm">Rozmawiamy o: <Link to="/ksiazka/$id" params={{ id: m.recommendations.id }} className="font-semibold text-primary hover:underline">{m.recommendations.title}</Link></p>
          )}
          {m.notes && <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{m.notes}</p>}
          <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
            <Users className="h-3.5 w-3.5" />
            {m.meeting_attendees.length ? m.meeting_attendees.map((a) => a.profiles?.display_name).join(", ") : "nikt jeszcze się nie zapisał"}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant={going ? "secondary" : "default"} onClick={() => toggle(m.id, going)}>{going ? "Będę ✓" : "Będę"}</Button>
            <Button size="sm" variant="outline" asChild>
              <a href={whatsappShareUrl(share)} target="_blank" rel="noreferrer"><Share2 className="h-4 w-4" />WhatsApp</a>
            </Button>
            {m.user_id === userId && (
              <Button size="sm" variant="ghost" onClick={async () => { if (confirm("Usunąć spotkanie?")) { await supabase.from("meetings").delete().eq("id", m.id); refresh(); } }}>
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </li>
    );
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Spotkania</h1>
          <p className="text-muted-foreground">Kiedy i gdzie widzimy się na żywo.</p>
        </div>
        <Button onClick={() => setOpen(!open)}><CalendarPlus className="h-4 w-4" />Zaplanuj spotkanie</Button>
      </div>
      {open && (
        <form onSubmit={create} className="mt-6 grid gap-4 rounded-xl border bg-card p-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="mt">Nazwa</Label><Input id="mt" required placeholder="np. Listopadowe spotkanie" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
          <div className="space-y-1.5"><Label htmlFor="md">Data i godzina</Label><Input id="md" type="datetime-local" required value={f.starts_at} onChange={(e) => setF({ ...f, starts_at: e.target.value })} /></div>
          <div className="space-y-1.5"><Label htmlFor="mp">Miejsce</Label><Input id="mp" value={f.place} onChange={(e) => setF({ ...f, place: e.target.value })} /></div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="mr">Książka do omówienia (opcjonalnie)</Label>
            <select id="mr" value={f.recommendation_id} onChange={(e) => setF({ ...f, recommendation_id: e.target.value })} className="h-9 w-full rounded-md border bg-background px-3 text-sm">
              <option value="">—</option>
              {recs.map((r) => <option key={r.id} value={r.id}>{r.title} — {r.author}</option>)}
            </select>
          </div>
          <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="mn">Notatki</Label><Textarea id="mn" rows={2} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></div>
          <div className="sm:col-span-2"><Button type="submit">Zapisz</Button></div>
        </form>
      )}
      <h2 className="mt-8 text-xl font-semibold">Nadchodzące</h2>
      {upcoming.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Brak zaplanowanych spotkań.</p> : <ul className="mt-3 space-y-3">{upcoming.map((m) => <Card key={m.id} m={m} />)}</ul>}
      {past.length > 0 && (
        <>
          <h2 className="mt-10 text-xl font-semibold text-muted-foreground">Minione</h2>
          <ul className="mt-3 space-y-3 opacity-75">{past.map((m) => <Card key={m.id} m={m} />)}</ul>
        </>
      )}
    </div>
  );
}
