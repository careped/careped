import type { FormData } from "./form-schema";

const vazio = (v: FormData[string] | undefined) =>
  Array.isArray(v) ? v.length === 0 : !v || v.trim() === "";

/** Campos que a lista de pacientes exibe, derivados da ficha. */
export function summarize(data: FormData) {
  const texto = (k: string) => {
    const v = data[k];
    return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
  };
  return {
    name: texto("nome") ?? "Sem nome",
    bed: texto("leito"),
    medicalRecordNo: texto("prontuario"),
    birthDate: texto("data_nasc"),
    sex: texto("sexo"),
  };
}

/** Preenche com os padrões do usuário só o que ainda está vazio na ficha. */
export function mergeDefaults(data: FormData, defaults: FormData) {
  const merged = { ...data };
  let count = 0;
  for (const [key, padrao] of Object.entries(defaults)) {
    if (vazio(merged[key]) && !vazio(padrao)) {
      merged[key] = padrao;
      count++;
    }
  }
  return { merged, count };
}
