import { describe, expect, it } from "vitest";
import {
  bookShareText,
  cleanName,
  matchExisting,
  normalizePassword,
  uniqueSorted,
} from "@/lib/text";

describe("hasło klubu", () => {
  it("nie zależy od wielkości liter ani polskich znaków", () => {
    for (const v of ["ZAKŁADKA", "zakładka", " Zakladka ", "ZAKLADKA"]) {
      expect(normalizePassword(v)).toBe(normalizePassword("zakładka"));
    }
    expect(normalizePassword("zakładki")).not.toBe(normalizePassword("zakładka"));
  });
});

describe("listy osób i kategorii", () => {
  it("dopasowuje istniejącą pisownię bez względu na wielkość liter", () => {
    expect(matchExisting("  marta ", ["Marta", "Ola"])).toBe("Marta");
    expect(matchExisting("Ewa  Nowak", ["Marta"])).toBe("Ewa Nowak");
  });

  it("imiona zaczyna wielką literą", () => {
    expect(cleanName("  marta   nowak ")).toBe("Marta Nowak");
    expect(cleanName("łucja")).toBe("Łucja");
  });

  it("usuwa duplikaty i sortuje po polsku", () => {
    expect(uniqueSorted(["Ola", "Łucja", "ola", null, "Ania", "Zosia"])).toEqual([
      "Ania",
      "Łucja",
      "Ola",
      "Zosia",
    ]);
  });
});

describe("udostępnianie", () => {
  it("skraca długi opis", () => {
    const text = bookShareText(
      {
        title: "Lalka",
        author: "Bolesław Prus",
        recommendedBy: "Marta",
        description: "a".repeat(400),
      },
      "https://example.com/ksiazka/1",
    );
    expect(text).toContain("*Lalka* – Bolesław Prus");
    expect(text).toContain("Poleca: Marta");
    expect(text).toContain("…");
    expect(text.endsWith("https://example.com/ksiazka/1")).toBe(true);
  });
});
