import { DEFAULTABLE_KEYS, type ComputedFieldId, type FormData } from "./form-schema";

const vazio = (v: FormData[string] | undefined) => {
  if (Array.isArray(v)) return v.length === 0;
  if (v && typeof v === "object") return Object.keys(v).length === 0;
  return !v || v.trim() === "";
};

/** Campos que a lista de pacientes exibe, derivados da ficha. */
export function summarize(data: FormData) {
  const texto = (k: string) => {
    const v = data[k];
    return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
  };
  return {
    name: texto("nome") ?? "Sem nome",
    bed: texto("leito"),
    birthDate: texto("data_nasc"),
    sex: texto("sexo"),
  };
}

/** Conectivos que não entram nas iniciais: "Maria de Souza" -> "M. S.". */
const PARTICULAS = new Set(["de", "da", "do", "das", "dos", "e", "di", "du", "del", "van", "von"]);

/**
 * Reduz um nome completo às iniciais. O nome por extenso identifica a criança e
 * não pode chegar ao banco: a ficha converte no próprio campo, ao sair dele.
 * Idempotente, então reaplicar a "M. L. C." devolve "M. L. C.".
 */
export function iniciais(nome: string): string {
  const partes = nome
    .split(/[\s.]+/)
    .filter(Boolean)
    .filter((p) => !PARTICULAS.has(p.toLowerCase()));
  if (partes.length === 0) return "";
  return partes.map((p) => `${p[0].toUpperCase()}.`).join(" ");
}

export const TRANSFORMS = { iniciais } as const;

/**
 * Fecha o texto com ponto, a não ser que ele já termine em pontuação. As
 * iniciais terminam em ponto ("M. L. C."), e concatená-las a uma frase sem
 * essa checagem produz ponto dobrado.
 */
export const frase = (t: string) => (/[.!?]$/.test(t) ? t : `${t}.`);

/**
 * IMC = peso (kg) / estatura (m)^2. Derivado, nunca salvo: peso e estatura mudam
 * a cada aferição e um IMC gravado ficaria desatualizado em silêncio.
 */
export function calcularIMC(data: FormData): string {
  const num = (k: string) => Number(String(data[k] ?? "").replace(",", "."));
  const peso = num("peso");
  const estaturaCm = num("estatura");
  if (!(peso > 0) || !(estaturaCm > 0)) return "";
  const metros = estaturaCm / 100;
  return (peso / (metros * metros)).toFixed(2);
}

export const COMPUTED_FIELDS: Record<ComputedFieldId, (data: FormData) => string> = {
  imc: calcularIMC,
};

/** Preenche com os padrões do usuário só o que ainda está vazio na ficha. */
export function mergeDefaults(data: FormData, defaults: FormData) {
  const merged = { ...data };
  let count = 0;
  for (const [key, padrao] of Object.entries(defaults)) {
    if (!DEFAULTABLE_KEYS.has(key)) continue;
    if (vazio(merged[key]) && !vazio(padrao)) {
      merged[key] = padrao;
      count++;
    }
  }
  return { merged, count };
}
