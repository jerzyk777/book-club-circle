import {
  createFileRoute,
  Link,
  Outlet,
  redirect,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, Plus, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { clearSession, getSession, setSession, useSession } from "@/lib/session";
import { cleanName } from "@/lib/text";

export const Route = createFileRoute("/_klub")({
  ssr: false,
  beforeLoad: ({ location }) => {
    if (!getSession()) throw redirect({ to: "/wejscie", search: { dokad: location.href } });
  },
  component: ClubLayout,
});

function ClubLayout() {
  const session = useSession();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const href = useRouterState({ select: (s) => s.location.href });
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const onAddPage = pathname === "/dodaj";
  // Pływający przycisk tylko na liście – na stronie książki zasłaniałby „Edytuj” i „Usuń”.
  const onFeed = pathname === "/";
  const [renaming, setRenaming] = useState(false);

  // Po wyjściu (albo gdy hasło klubu się zmieni) wróć do ekranu wejścia.
  useEffect(() => {
    if (!session) navigate({ to: "/wejscie", search: { dokad: href }, replace: true });
  }, [session, navigate, href]);

  if (!session) return null;

  return (
    <div className={`min-h-dvh sm:pb-10 ${onFeed ? "pb-28" : "pb-10"}`}>
      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <Link to="/" className="font-serif text-2xl font-bold text-primary">
            Zakładka
          </Link>
          <div className="ml-auto flex items-center gap-2">
            {!onAddPage && (
              <Button asChild className="hidden sm:inline-flex">
                <Link to="/dodaj">
                  <Plus className="h-4 w-4" />
                  Poleć książkę
                </Link>
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-10 max-w-40 gap-1.5 px-3">
                  <UserRound className="h-4 w-4 shrink-0" />
                  <span className="truncate">{session.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="font-normal text-muted-foreground">
                  Wpisy podpisujesz jako {session.name}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="py-2.5" onSelect={() => setRenaming(true)}>
                  <UserRound className="h-4 w-4" />
                  Zmień imię
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="py-2.5"
                  onSelect={() => {
                    queryClient.clear();
                    clearSession();
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  Wyjdź
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-5 sm:py-8">
        <Outlet />
      </main>

      {onFeed && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:hidden">
          <Button
            asChild
            size="lg"
            className="pointer-events-auto h-14 rounded-full px-7 text-base shadow-lg"
          >
            <Link to="/dodaj">
              <Plus className="h-5 w-5" />
              Poleć książkę
            </Link>
          </Button>
        </div>
      )}

      <RenameDialog
        open={renaming}
        onOpenChange={setRenaming}
        current={session.name}
        onSave={(name) => setSession({ ...session, name })}
      />
    </div>
  );
}

function RenameDialog({
  open,
  onOpenChange,
  current,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  current: string;
  onSave: (name: string) => void;
}) {
  const [name, setName] = useState(current);
  useEffect(() => {
    if (open) setName(current);
  }, [open, current]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Zmień imię</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const clean = cleanName(name);
            if (!clean) return;
            onSave(clean);
            onOpenChange(false);
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="rename">Twoje imię</Label>
            <Input
              id="rename"
              required
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-12 text-base"
            />
          </div>
          <DialogFooter>
            <Button type="submit" className="h-11 w-full sm:w-auto">
              Zapisz
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
