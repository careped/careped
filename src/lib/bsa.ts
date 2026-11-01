// Superfície corporal (SC / BSA): fórmulas clínicas a partir de peso (kg) e altura (cm).

import { z } from "zod";

export interface BsaFormula {
  id: string;
  name: string;
  /** Expressão como aparece na literatura, com peso em kg e altura em cm. */
  expression: string;
  compute: (weightKg: number, heightCm: number) => number;
}

export const BSA_FORMULAS: BsaFormula[] = [
  {
    id: "mosteller",
    name: "Mosteller",
    expression: "√(altura × peso ÷ 3600)",
    compute: (w, h) => Math.sqrt((h * w) / 3600),
  },
  {
    id: "dubois",
    name: "DuBois & DuBois",
    expression: "0,007184 × peso^0,425 × altura^0,725",
    compute: (w, h) => 0.007184 * Math.pow(w, 0.425) * Math.pow(h, 0.725),
  },
  {
    id: "haycock",
    name: "Haycock",
    expression: "0,024265 × peso^0,53 × altura^0,396",
    compute: (w, h) => 0.024265 * Math.pow(w, 0.53) * Math.pow(h, 0.396),
  },
  {
    id: "gehan",
    name: "Gehan & George",
    expression: "0,0235 × peso^0,51456 × altura^0,4236",
    compute: (w, h) => 0.0235 * Math.pow(w, 0.51456) * Math.pow(h, 0.4236),
  },
  {
    id: "takahira",
    name: "Takahira",
    expression: "0,007241 × peso^0,425 × altura^0,725",
    compute: (w, h) => 0.007241 * Math.pow(w, 0.425) * Math.pow(h, 0.725),
  },
  {
    id: "fujimoto",
    name: "Fujimoto",
    expression: "0,008883 × peso^0,444 × altura^0,663",
    compute: (w, h) => 0.008883 * Math.pow(w, 0.444) * Math.pow(h, 0.663),
  },
];

/** Fórmula usada como valor principal na tela. */
export const PRIMARY_BSA_ID = "mosteller";

export const BSA_LIMITS = {
  peso: { min: 0.3, max: 300, unit: "kg" },
  altura: { min: 20, max: 250, unit: "cm" },
} as const;

/** Aceita vírgula decimal brasileira; devolve null para lixo ou vazio. */
export function parseMeasure(raw: string): number | null {
  const text = raw.trim().replace(",", ".");
  if (!text || !/^\d{0,5}(\.\d{0,3})?$/.test(text)) return null;
  const n = Number(text);
  return Number.isFinite(n) ? n : null;
}

const measure = (kind: "peso" | "altura") =>
  z
    .number({ message: `${kind} inválida` })
    .min(BSA_LIMITS[kind].min, {
      message: `${kind} deve ser ≥ ${BSA_LIMITS[kind].min} ${BSA_LIMITS[kind].unit}`,
    })
    .max(BSA_LIMITS[kind].max, {
      message: `${kind} deve ser ≤ ${BSA_LIMITS[kind].max} ${BSA_LIMITS[kind].unit}`,
    });

export const bsaInputSchema = z.object({
  peso: measure("peso"),
  altura: measure("altura"),
});

export interface BsaResult {
  formula: BsaFormula;
  value: number;
}

/** null enquanto peso/altura não forem números válidos dentro dos limites. */
export function computeBsa(
  pesoRaw: string,
  alturaRaw: string,
): { results: BsaResult[]; primary: BsaResult | null } | null {
  const parsed = bsaInputSchema.safeParse({
    peso: parseMeasure(pesoRaw),
    altura: parseMeasure(alturaRaw),
  });
  if (!parsed.success) return null;

  const { peso, altura } = parsed.data;
  const results = BSA_FORMULAS.map((formula) => ({
    formula,
    value: formula.compute(peso, altura),
  }));
  const primary = results.find((r) => r.formula.id === PRIMARY_BSA_ID) ?? null;
  return { results, primary };
}

/** Mensagem de erro amigável por campo, ou null quando o valor é válido. */
export function measureError(kind: "peso" | "altura", raw: string): string | null {
  if (!raw.trim()) return null;
  const n = parseMeasure(raw);
  if (n === null) return "Use apenas números";
  const { min, max, unit } = BSA_LIMITS[kind];
  if (n < min) return `Mínimo ${min} ${unit}`;
  if (n > max) return `Máximo ${max} ${unit}`;
  return null;
}

export function formatBsa(value: number, digits = 2): string {
  return value.toFixed(digits).replace(".", ",");
}
