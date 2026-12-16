import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { clearSession, useRequiredSession } from "./session";
import { listBooks } from "./club.functions";

export function isWrongPassword(error: unknown) {
  return error instanceof Error && error.message.includes("ZLE_HASLO");
}

/** Wszystkie (nieusunięte) książki klubu, najnowsze pierwsze. */
export function useBooks() {
  const { password } = useRequiredSession();
  const query = useQuery({
    // Hasło w kluczu: po zmianie hasła stary błąd nie miesza się z nowym logowaniem.
    queryKey: ["books", password],
    queryFn: () => listBooks({ data: { password } }),
  });
  // Jeśli hasło klubu zostało zmienione – wróć do ekranu wejścia.
  useEffect(() => {
    if (isWrongPassword(query.error)) clearSession();
  }, [query.error]);
  return query;
}

export function useRefreshBooks() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ["books"] });
}
