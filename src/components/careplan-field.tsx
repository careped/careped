import { useMemo, useState } from "react";
import { Plus, Search, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  APRAZAMENTOS,
  CARE_DOMAINS,
  domainForDiagnosis,
  newCarePlanSet,
  type CarePlanSet,
} from "@/lib/careplan";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface Props {
  value: CarePlanSet[];
  onChange: (next: CarePlanSet[]) => void;
}

export function CarePlanField({ value, onChange }: Props) {
  const [pickerFor, setPickerFor] = useState<string | null>(null);

  const updateSet = (id: string, patch: Partial<CarePlanSet>) =>
    onChange(value.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const removeSet = (id: string) => onChange(value.filter((s) => s.id !== id));

  const addSet = () => onChange([...value, newCarePlanSet()]);

  return (
    <div className="space-y-4">
      {value.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/30 p-6 text-center">
          <p className="text-sm text-muted-foreground">
            Nenhum diagnóstico adicionado ainda.
          </p>
        </div>
      ) : (
        value.map((set, i) => (
          <CareSetCard
            key={set.id}
            index={i}
            set={set}
            onChange={(patch) => updateSet(set.id, patch)}
            onRemove={() => removeSet(set.id)}
            onOpenPicker={() => setPickerFor(set.id)}
          />
        ))
      )}

      <Button
        type="button"
        variant="outline"
        onClick={addSet}
        className="w-full rounded-xl border-dashed"
      >
        <Plus className="h-4 w-4" /> Adicionar diagnóstico
      </Button>

      <DiagnosisPicker
        open={pickerFor !== null}
        onClose={() => setPickerFor(null)}
        onPick={(diagnosis) => {
          if (pickerFor) updateSet(pickerFor, { diagnosis, interventions: [] });
          setPickerFor(null);
        }}
      />
    </div>
  );
}

function CareSetCard({
  index,
  set,
  onChange,
  onRemove,
  onOpenPicker,
}: {
  index: number;
  set: CarePlanSet;
  onChange: (patch: Partial<CarePlanSet>) => void;
  onRemove: () => void;
  onOpenPicker: () => void;
}) {
  const [customIntervention, setCustomIntervention] = useState("");
  const domain = domainForDiagnosis(set.diagnosis);
  const available = domain
    ? domain.interventions
    : CARE_DOMAINS.flatMap((d) => d.interventions);
  const suggestions = useMemo(
    () =>
      [...new Set(available)].filter(
        (t) => !set.interventions.some((iv) => iv.text === t),
      ),
    [available, set.interventions],
  );

  const toggleIntervention = (text: string) => {
    const exists = set.interventions.find((iv) => iv.text === text);
    if (exists) {
      onChange({
        interventions: set.interventions.filter((iv) => iv.text !== text),
      });
    } else {
      onChange({
        interventions: [
          ...set.interventions,
          { text, schedule: "Se necessário" },
        ],
      });
    }
  };

  const addCustom = () => {
    const t = customIntervention.trim();
    if (!t) return;
    if (!set.interventions.some((iv) => iv.text === t)) {
      onChange({
        interventions: [...set.interventions, { text: t, schedule: "Se necessário" }],
      });
    }
    setCustomIntervention("");
  };

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-2.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Diagnóstico {index + 1}
        </span>
        <button
          type="button"
          onClick={onRemove}
          className="rounded-full p-1 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
          aria-label="Remover diagnóstico"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-4 p-4">
        {/* Diagnosis */}
        {set.diagnosis ? (
          <div className="flex items-start justify-between gap-2 rounded-lg border border-brand/40 bg-brand-soft px-3 py-2.5">
            <p className="text-sm font-medium text-primary">{set.diagnosis}</p>
            <button
              type="button"
              onClick={() => onChange({ diagnosis: "", interventions: [] })}
              className="shrink-0 rounded-full p-0.5 text-primary/70 hover:text-primary"
              aria-label="Trocar diagnóstico"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenPicker}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-brand/50 bg-brand-soft/50 px-3 py-3 text-sm font-medium text-primary transition hover:bg-brand-soft"
          >
            <Search className="h-4 w-4" /> Escolher diagnóstico de enfermagem
          </button>
        )}

        {/* Interventions */}
        {set.diagnosis ? (
          <>
            {set.interventions.length > 0 ? (
              <div className="space-y-2">
                {set.interventions.map((iv) => (
                  <div
                    key={iv.text}
                    className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2"
                  >
                    <p className="min-w-0 flex-1 text-sm text-foreground">
                      {iv.text}
                    </p>
                    <select
                      value={iv.schedule}
                      onChange={(e) =>
                        onChange({
                          interventions: set.interventions.map((x) =>
                            x.text === iv.text
                              ? { ...x, schedule: e.target.value }
                              : x,
                          ),
                        })
                      }
                      className="h-8 shrink-0 rounded-md border border-border bg-card px-2 text-xs text-foreground"
                      aria-label="Aprazamento"
                    >
                      {APRAZAMENTOS.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => toggleIntervention(iv.text)}
                      className="shrink-0 rounded-full p-1 text-muted-foreground hover:text-destructive"
                      aria-label="Remover intervenção"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}

            <div>
              <p className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Intervenções sugeridas {domain ? `(${domain.title.replace(/^Domínio \d+ — /, "")})` : ""}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => toggleIntervention(t)}
                    className={cn("chip")}
                  >
                    <Plus className="mr-1 inline h-3 w-3" />
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Input
                value={customIntervention}
                onChange={(e) => setCustomIntervention(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustom();
                  }
                }}
                placeholder="Escrever intervenção personalizada…"
                className="h-9 text-sm"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addCustom}
                className="h-9 shrink-0"
              >
                <Plus className="h-4 w-4" /> Adicionar
              </Button>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

function DiagnosisPicker({
  open,
  onClose,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (diagnosis: string) => void;
}) {
  const [q, setQ] = useState("");
  const [custom, setCustom] = useState("");

  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "");

  const filtered = useMemo(() => {
    const needle = norm(q.trim());
    if (!needle) return CARE_DOMAINS;
    return CARE_DOMAINS.map((d) => ({
      ...d,
      diagnoses: d.diagnoses.filter((dx) => norm(dx).includes(needle)),
    })).filter((d) => d.diagnoses.length > 0);
  }, [q]);

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => {
        if (!o) onClose();
      }}
    >
      <SheetContent side="right" className="w-[92vw] overflow-y-auto sm:w-[480px]">
        <SheetHeader>
          <SheetTitle>Diagnóstico de enfermagem</SheetTitle>
        </SheetHeader>

        <div className="relative mt-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar diagnóstico…"
            className="pl-9"
          />
        </div>

        <div className="mt-3 flex gap-2">
          <Input
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="Ou escreva um diagnóstico próprio…"
            className="h-9 text-sm"
          />
          <Button
            type="button"
            size="sm"
            className="h-9 shrink-0"
            disabled={!custom.trim()}
            onClick={() => onPick(custom.trim())}
          >
            Usar
          </Button>
        </div>

        <div className="mt-5 space-y-5 pb-10">
          {filtered.map((d) => (
            <div key={d.id}>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {d.title}
              </p>
              <div className="space-y-1">
                {d.diagnoses.map((dx) => (
                  <button
                    type="button"
                    key={dx}
                    onClick={() => onPick(dx)}
                    className="w-full rounded-lg px-3 py-2 text-left text-sm text-foreground transition hover:bg-brand-soft hover:text-primary"
                  >
                    {dx}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhum diagnóstico encontrado — use o campo acima para escrever o seu.
            </p>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
