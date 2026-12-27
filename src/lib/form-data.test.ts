import { expect, test } from "bun:test";

import { calcularIMC, frase, iniciais, mergeDefaults, summarize } from "./form-data";

test("summarize usa o nome da ficha e ignora campos em branco", () => {
  expect(summarize({ nome: "  A. S.  ", leito: "  ", sexo: "Feminino" })).toEqual({
    name: "A. S.",
    bed: null,
    birthDate: null,
    sex: "Feminino",
  });
});

test("iniciais reduz o nome completo e descarta os conectivos", () => {
  expect(iniciais("Maria Letícia Henriques Dias Carneiro")).toBe("M. L. H. D. C.");
  expect(iniciais("joão de souza e silva")).toBe("J. S. S.");
  expect(iniciais("  Ana  ")).toBe("A.");
});

test("iniciais é idempotente, então reaplicar no campo não corrompe o valor", () => {
  expect(iniciais("M. L. H. D. C.")).toBe("M. L. H. D. C.");
  expect(iniciais("")).toBe("");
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

test("frase nao dobra o ponto de um texto que ja termina em pontuacao", () => {
  // O diálogo de remoção e a abertura da evolução concatenam as iniciais,
  // que ja terminam em ponto, ao fim de uma frase.
  expect(frase("M. L. C.")).toBe("M. L. C.");
  expect(frase("Novo paciente")).toBe("Novo paciente.");
  expect(frase("Quem e voce?")).toBe("Quem e voce?");
});
