import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { searchPlaces, type Place } from "@/lib/geo";

export function PlaceSearch({ value, onChange, onClear }: { value: Place | null; onChange: (p: Place) => void; onClear?: () => void }) {
  const [q, setQ] = useState(value?.name ?? "");
  const [results, setResults] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    const t = setTimeout(() => searchPlaces(q).then(r => { if (active) setResults(r); }).catch(() => { if (active) setResults([]); }), 300);
    return () => { active = false; clearTimeout(t); };
  }, [q, open]);

  return (
    <div className="relative">
      <Input
        value={q}
        placeholder="Şehir yazın, örn. İzmir"
        onChange={(e) => { setQ(e.target.value); setResults([]); setOpen(true); onClear?.(); }}
        aria-label="Doğum yeri"
      />
      {open && results.length > 0 && (
        <ul className="absolute z-20 mt-1 w-full overflow-hidden rounded-md border border-border bg-popover shadow-glow">
          {results.map((r) => (
            <li key={`${r.latitude},${r.longitude}`}>
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm hover:bg-accent"
                onClick={() => { onChange(r); setQ(r.name); setOpen(false); }}
              >
                {r.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
