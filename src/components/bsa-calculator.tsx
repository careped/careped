import { useMemo, useState } from "react";
import { Check, Copy, RotateCcw, Ruler } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  BSA_FORMULAS,
  BSA_LIMITS,
  computeBsa,
  formatBsa,
  measureError,
} from "@/lib/bsa";
import { cn } from "@/lib/utils";

export function BsaCalculator() {
  const [peso, setPeso] = useState("");
  const [altura, setAltura] = useState("");
  const [copied, setCopied] = useState(false);

  const pesoError = measureError("peso", peso);
  const alturaError = measureError("altura", altura);

  const computed = useMemo(() => computeBsa(peso, altura), [peso, altura]);

  const copy = async () => {
    if (!computed?.primary) return;
    const lines = [
      `Superfície corporal: ${formatBsa(computed.primary.value)} m² (Mosteller)`,
      ...computed.results.map(
        (r) => `${r.formula.name}: ${formatBsa(r.value)} m²`,
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      toast.success("Superfície corporal copiada");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Não foi possível copiar");
    }
  };

  const clear = () => {
    setPeso("");
    setAltura("");
  };

  const hasInput = Boolean(peso.trim() || altura.trim());

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-1 flex items-center gap-2">
        <Ruler className="h-4 w-4 text-primary" />
        <h2 className="font-display text-xl text-primary">
          Superfície corporal
        </h2>
      </div>
      <p className="mb-5 text-sm text-muted-foreground">
        Digite peso e altura para calcular a superfície corporal (SC). O valor
        aparece na hora, nas principais fórmulas usadas na pediatria.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="bsa-peso" className="mb-1.5 block text-xs uppercase tracking-wider">
            Peso
          </Label>
          <div className="relative">
            <Input
              id="bsa-peso"
              inputMode="decimal"
              autoComplete="off"
              placeholder="Ex.: 12,5"
              value={peso}
              onChange={(e) => setPeso(e.target.value)}
              aria-invalid={Boolean(pesoError)}
              className={cn("pr-12", pesoError && "border-destructive")}
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
              {BSA_LIMITS.peso.unit}
            </span>
          </div>
          {pesoError ? (
            <p className="mt-1 text-xs text-destructive">{pesoError}</p>
          ) : null}
        </div>

        <div>
          <Label htmlFor="bsa-altura" className="mb-1.5 block text-xs uppercase tracking-wider">
            Altura
          </Label>
          <div className="relative">
            <Input
              id="bsa-altura"
              inputMode="decimal"
              autoComplete="off"
              placeholder="Ex.: 88"
              value={altura}
              onChange={(e) => setAltura(e.target.value)}
              aria-invalid={Boolean(alturaError)}
              className={cn("pr-12", alturaError && "border-destructive")}
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
              {BSA_LIMITS.altura.unit}
            </span>
          </div>
          {alturaError ? (
            <p className="mt-1 text-xs text-destructive">{alturaError}</p>
          ) : null}
        </div>
      </div>

      {computed?.primary ? (
        <>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-4 rounded-xl bg-brand-soft px-4 py-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Superfície corporal — {computed.primary.formula.name}
              </p>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-4xl text-primary">
                  {formatBsa(computed.primary.value)}
                </span>
                <span className="text-sm font-medium text-primary">m²</span>
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={copy}
              className="rounded-full border-brand bg-card"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copied ? "Copiado" : "Copiar"}
            </Button>
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">Fórmula</th>
                  <th className="px-3 py-2 text-right font-medium">SC (m²)</th>
                </tr>
              </thead>
              <tbody>
                {computed.results.map((r) => (
                  <tr
                    key={r.formula.id}
                    className="border-t border-border last:bg-brand-soft/40"
                  >
                    <td className="px-3 py-2">
                      <span className="font-medium text-foreground">
                        {r.formula.name}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {r.formula.expression}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-primary">
                      {formatBsa(r.value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="mt-5 rounded-xl border border-dashed border-border bg-muted/20 px-4 py-6 text-center text-sm text-muted-foreground">
          {hasInput
            ? "Ajuste peso e altura para ver o resultado."
            : "O resultado aparece assim que peso e altura forem válidos."}
        </div>
      )}

      {hasInput ? (
        <div className="mt-3 flex justify-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clear}
            className="rounded-full text-muted-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Limpar
          </Button>
        </div>
      ) : null}

      <p className="mt-4 text-xs text-muted-foreground">
        A SC muda pouco entre fórmulas; use a que o seu serviço adota — Mosteller
        é a mais comum por ser simples de conferir.
      </p>
    </div>
  );
}

export const BSA_FORMULA_COUNT = BSA_FORMULAS.length;
