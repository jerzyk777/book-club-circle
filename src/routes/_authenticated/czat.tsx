import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const messagesQuery = queryOptions({
  queryKey: ["messages"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("messages")
      .select("*, profiles(display_name)")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    return data.reverse();
  },
});

export const Route = createFileRoute("/_authenticated/czat")({
  head: () => ({ meta: [{ title: "Czat — Zakładka" }, { name: "description", content: "Krótki czat grupy o książkach." }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(messagesQuery),
  component: Chat,
});

function Chat() {
  const { userId } = Route.useRouteContext();
  const qc = useQueryClient();
  const { data } = useSuspenseQuery(messagesQuery);
  const [text, setText] = useState("");
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ch = supabase
      .channel(`messages-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, () =>
        qc.invalidateQueries({ queryKey: ["messages"] }),
      )
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc]);

  useEffect(() => { bottom.current?.scrollIntoView(); }, [data.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setText("");
    const { error } = await supabase.from("messages").insert({ body });
    if (error) { toast.error("Nie udało się wysłać."); setText(body); return; }
    qc.invalidateQueries({ queryKey: ["messages"] });
  }

  return (
    <div className="flex h-[calc(100vh-10rem)] flex-col">
      <h1 className="text-3xl font-bold">Czat</h1>
      <p className="text-sm text-muted-foreground">Na szybkie „co teraz czytasz?” — główne rozmowy zostają na WhatsAppie.</p>
      <div className="mt-4 flex-1 space-y-3 overflow-y-auto rounded-xl border bg-card p-4">
        {data.length === 0 && <p className="text-center text-sm text-muted-foreground">Napisz pierwszą wiadomość.</p>}
        {data.map((m) => {
          const mine = m.user_id === userId;
          return (
            <div key={m.id} className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
              <span className="text-[11px] text-muted-foreground">
                {mine ? "Ty" : m.profiles?.display_name} · {new Date(m.created_at).toLocaleString("pl-PL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
              </span>
              <p className={cn("max-w-[80%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm", mine ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground")}>
                {m.body}
              </p>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>
      <form onSubmit={send} className="mt-3 flex gap-2">
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Napisz coś…" maxLength={2000} />
        <Button type="submit" aria-label="Wyślij"><Send className="h-4 w-4" /></Button>
      </form>
    </div>
  );
}
