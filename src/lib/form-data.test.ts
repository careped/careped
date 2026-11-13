import { expect, test } from "bun:test";

import { mergeDefaults, summarize } from "./form-data";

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
