export type BookLink = { label: string; url: string };

/** Search links to Polish reading / audiobook services for a given title. */
export function serviceSearchLinks(title: string, author: string): BookLink[] {
  const q = encodeURIComponent(`${title} ${author}`.trim());
  return [
    { label: "Legimi", url: `https://www.legimi.pl/szukaj/?szukaj=${q}` },
    { label: "Storytel", url: `https://www.storytel.com/pl/search?query=${q}` },
    { label: "Empik Go", url: `https://www.empik.com/szukaj/produkt?q=${q}` },
    { label: "Audioteka", url: `https://audioteka.com/pl/szukaj?phrase=${q}` },
    { label: "Lubimy Czytać", url: `https://lubimyczytac.pl/szukaj/ksiazki?phrase=${q}` },
  ];
}

export function parseLinks(raw: unknown): BookLink[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (l): l is BookLink =>
      !!l && typeof l === "object" && typeof (l as BookLink).url === "string" && /^https?:\/\//.test((l as BookLink).url),
  );
}

export function averageRating(ratings: (number | null)[]): number | null {
  const valid = ratings.filter((r): r is number => typeof r === "number");
  if (!valid.length) return null;
  return Math.round((valid.reduce((a, b) => a + b, 0) / valid.length) * 10) / 10;
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}
