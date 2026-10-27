import { useState } from "react";
import { Plus, X } from "lucide-react";
import { SCALES, type ScaleValue } from "@/lib/scales";
import { ScaleField } from "@/components/scale-field";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface Props {
  value: Record<string, ScaleValue>;
  onChange: (next: Record<string, ScaleValue>) => void;
}

export function ScalesField({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const applied = SCALES.filter((s) => value[s.id] !== undefined);
  const available = SCALES.filter((s) => value[s.id] === undefined);

  const addScale = (id: string) => {
    onChange({ ...value, [id]: {} });
    setOpen(false);
  };

  const removeScale = (id: string) => {
    const next = { ...value };
    delete next[id];
    onChange(next);
  };

  const setScaleValue = (id: string, v: ScaleValue) =>
    onChange({ ...value, [id]: v });

  return (
    <div className="space-y-4">
      {applied.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-6 text-center text-sm text-muted-foreground">
          Nenhuma escala aplicada ainda. Adicione apenas as que se aplicam a
          este paciente.
        </p>
      ) : (
        applied.map((scale) => (
          <div key={scale.id} className="relative">
            <ScaleField
              scale={scale}
              value={value[scale.id] ?? {}}
              onChange={(v) => setScaleValue(scale.id, v)}
            />
            <button
              type="button"
              onClick={() => removeScale(scale.id)}
              aria-label={`Remover ${scale.title}`}
              className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))
      )}

      {available.length > 0 ? (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              className="w-full rounded-xl border-dashed"
            >
              <Plus className="h-4 w-4" /> Adicionar escala
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[88vw] overflow-y-auto sm:w-[420px]">
            <SheetHeader>
              <SheetTitle>Escolher escala</SheetTitle>
            </SheetHeader>
            <div className="mt-4 space-y-2">
              {available.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => addScale(s.id)}
                  className="w-full rounded-xl border border-border px-4 py-3 text-left transition hover:bg-muted"
                >
                  <p className="text-sm font-medium text-foreground">{s.title}</p>
                  {s.description ? (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {s.description}
                    </p>
                  ) : null}
                </button>
              ))}
            </div>
          </SheetContent>
        </Sheet>
      ) : null}
    </div>
  );
}
