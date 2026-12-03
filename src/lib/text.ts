/** Hasło porównujemy bez wielkości liter i polskich znaków: „ZAKŁADKA” = „zakladka”. */
export function normalizePassword(value: string) {
  return value.trim().toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/\p{M}/gu, "");
}

/** Usuwa zbędne spacje z imion i nazw kategorii. */
export function cleanLabel(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

/** Imiona zaczynamy wielką literą: „marta nowak” → „Marta Nowak”. */
export function cleanName(value: string) {
  return cleanLabel(value)
    .split(" ")
    .map((w) => (w ? w[0]!.toLocaleUpperCase("pl") + w.slice(1) : w))
    .join(" ");
}

/**
 * Jeśli taka wartość już istnieje (bez względu na wielkość liter), zwraca istniejącą pisownię,
 * żeby „marta” i „Marta” nie stały się dwiema osobami.
 */
export function matchExisting(value: string, existing: string[]) {
  const clean = cleanLabel(value);
  const key = clean.toLocaleLowerCase("pl");
  return existing.find((e) => e.toLocaleLowerCase("pl") === key) ?? clean;
}

/** Unikalne, posortowane alfabetycznie (po polsku) wartości. */
export function uniqueSorted(values: (string | null | undefined)[]) {
  const seen = new Map<string, string>();
  for (const v of values) {
    if (!v) continue;
    const key = v.toLocaleLowerCase("pl");
    if (!seen.has(key)) seen.set(key, v);
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b, "pl"));
}

export function whatsappShareUrl(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function bookShareText(
  book: { title: string; author: string; recommendedBy: string; description: string | null },
  url: string,
) {
  const lines = [`📖 *${book.title}* – ${book.author}`, `Poleca: ${book.recommendedBy}`];
  if (book.description) {
    const d =
      book.description.length > 280
        ? `${book.description.slice(0, 277).trimEnd()}…`
        : book.description;
    lines.push("", d);
  }
  lines.push("", url);
  return lines.join("\n");
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
