import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const NEW = "__nowa__";

/**
 * Rozwijana lista istniejących wartości z możliwością dopisania nowej.
 * Używa natywnego <select>, który na telefonie otwiera wygodny systemowy wybierak.
 */
export function ChoiceField({
  label,
  options,
  value,
  onChange,
  newLabel,
  newPlaceholder,
  emptyLabel,
  required = false,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  newLabel: string;
  newPlaceholder: string;
  /** Jeśli podane – pole jest opcjonalne i ta etykieta oznacza brak wartości. */
  emptyLabel?: string;
  required?: boolean;
}) {
  const id = useId();
  const inList = value === "" || options.includes(value);
  const [typing, setTyping] = useState(!inList);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typing) inputRef.current?.focus();
  }, [typing]);

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>
        {label}
        {!required && <span className="font-normal text-muted-foreground"> (opcjonalnie)</span>}
      </Label>
      {typing ? (
        <div className="flex gap-2">
          <Input
            ref={inputRef}
            id={id}
            value={value}
            required={required}
            maxLength={60}
            placeholder={newPlaceholder}
            onChange={(e) => onChange(e.target.value)}
            className="h-12 text-base"
          />
          {options.length > 0 && (
            <button
              type="button"
              className="shrink-0 rounded-md px-3 text-sm font-semibold text-primary hover:bg-accent"
              onClick={() => {
                setTyping(false);
                onChange(options.includes(value) ? value : "");
              }}
            >
              Wybierz z listy
            </button>
          )}
        </div>
      ) : (
        <div className="relative">
          <select
            id={id}
            value={value}
            required={required}
            onChange={(e) => {
              if (e.target.value === NEW) {
                onChange("");
                setTyping(true);
              } else {
                onChange(e.target.value);
              }
            }}
            className="h-12 w-full appearance-none rounded-md border border-input bg-card px-3 pr-10 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <option value="" disabled={!emptyLabel}>
              {emptyLabel ?? "Wybierz…"}
            </option>
            {options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
            <option value={NEW}>➕ {newLabel}</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      )}
    </div>
  );
}
