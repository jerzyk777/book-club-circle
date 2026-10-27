import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Stars({ value, size = 16 }: { value: number | null; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={value ? `Ocena ${value} z 5` : "Brak ocen"}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          style={{ width: size, height: size }}
          className={cn(value && i <= Math.round(value) ? "fill-star text-star" : "text-border")}
        />
      ))}
    </span>
  );
}

export function StarInput({ value, onChange }: { value: number | null; onChange: (v: number | null) => void }) {
  return (
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          aria-label={`${i} gwiazdek`}
          onClick={() => onChange(value === i ? null : i)}
          className="rounded p-0.5 transition-transform hover:scale-110"
        >
          <Star className={cn("h-6 w-6", value && i <= value ? "fill-star text-star" : "text-border")} />
        </button>
      ))}
    </div>
  );
}
