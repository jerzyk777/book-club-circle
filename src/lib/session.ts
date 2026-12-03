// Hasło klubu i imię zapamiętane w przeglądarce.
import { useSyncExternalStore } from "react";

export type Session = { password: string; name: string };

const KEY = "zakladka-sesja";
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: Session | null } = { raw: null, value: null };

function read(): Session | null {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    raw = memoryFallback;
  }
  if (raw === cache.raw) return cache.value;
  let value: Session | null = null;
  try {
    const parsed = raw ? JSON.parse(raw) : null;
    if (
      parsed &&
      typeof parsed.password === "string" &&
      typeof parsed.name === "string" &&
      parsed.name
    ) {
      value = { password: parsed.password, name: parsed.name };
    }
  } catch {
    value = null;
  }
  cache = { raw, value };
  return value;
}

// Gdy przeglądarka blokuje localStorage (np. tryb prywatny), trzymamy sesję w pamięci.
let memoryFallback: string | null = null;

function write(value: Session | null) {
  const raw = value ? JSON.stringify(value) : null;
  try {
    if (raw) window.localStorage.setItem(KEY, raw);
    else window.localStorage.removeItem(KEY);
  } catch {
    memoryFallback = raw;
  }
  listeners.forEach((l) => l());
}

export function getSession() {
  if (typeof window === "undefined") return null;
  return read();
}

export function setSession(value: Session) {
  write(value);
}

export function clearSession() {
  write(null);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useSession() {
  return useSyncExternalStore(subscribe, getSession, () => null);
}

/** Do użycia na stronach za bramką – sesja zawsze istnieje. */
export function useRequiredSession(): Session {
  const s = useSession();
  if (!s) throw new Error("Brak sesji");
  return s;
}
