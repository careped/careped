import { expect, test } from "bun:test";

import { calcularIMC, mergeDefaults, summarize } from "./form-data";

test("summarize usa o nome da ficha e ignora campos em branco", () => {
  expect(summarize({ nome: "  Ana  ", leito: "  ", prontuario: "123" })).toEqual({
    name: "Ana",
    bed: null,
    medicalRecordNo: "123",
    birthDate: null,
    sex: null,
  });
});

test("summarize cai para 'Sem nome' quando a ficha não tem nome", () => {
  expect(summarize({}).name).toBe("Sem nome");
});

test("mergeDefaults preenche só o que está vazio e conta o que mudou", () => {
  const { merged, count } = mergeDefaults(
    { higiene: "Prejudicada", turgor: "", alergias: [] },
    { higiene: "Preservada", turgor: "Normal", alergias: ["Poeira"], vazio: "" },
  );
  expect(merged).toEqual({
    higiene: "Prejudicada",
    turgor: "Normal",
    alergias: ["Poeira"],
  });
  expect(count).toBe(2);
});

test("calcularIMC usa peso em kg e estatura em cm", () => {
  expect(calcularIMC({ peso: "59", estatura: "158" })).toBe("23.63");
  expect(calcularIMC({ peso: "12,5", estatura: "90" })).toBe("15.43");
});

test("calcularIMC fica vazio sem peso ou estatura válidos", () => {
  expect(calcularIMC({ peso: "59" })).toBe("");
  expect(calcularIMC({ peso: "0", estatura: "158" })).toBe("");
  expect(calcularIMC({ peso: "abc", estatura: "158" })).toBe("");
});

test("mergeDefaults ignora dados do paciente salvos em padrões antigos", () => {
  const { merged, count } = mergeDefaults(
    { peso: "", higiene: "" },
    { peso: "70", higiene: "Preservada" },
  );
  expect(merged.peso).toBe("");
  expect(merged.higiene).toBe("Preservada");
  expect(count).toBe(1);
});
