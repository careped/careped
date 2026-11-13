import { expect, test } from "bun:test";

import { buildEvolution } from "./evolution";
import type { FormData } from "./form-schema";

const ficha: FormData = {
  nome: "MLHDC",
  idade: "25",
  sexo: "Feminino",
  leito: "2",
  prontuario: "12A",
  historico_texto: "Histórico pessoal cirúrgico de colecistectomia",
  data_admissao: "2026-11-01",
  motivo_descricao: "Crise hipertensiva",
  queixas_atuais: "Cefaleia",
  sono_estado: ["Sonolenta", "Dificuldade para acordar"],
  imunizacao: "Completa",
  fr: "17",
  pa: "110x90",
  peso: "59",
  estatura: "158",
};

test("a abertura junta identificação, histórico e internamento em um parágrafo", () => {
  const [primeira] = buildEvolution(ficha).split("\n");
  expect(primeira).toBe(
    "MLHDC, 25 anos, sexo feminino, leito 2, prontuário 12A. " +
      "Histórico pessoal cirúrgico de colecistectomia. " +
      "Admitida na data de 01/11/2026 apresentando crise hipertensiva. " +
      "Queixas atuais: cefaleia.",
  );
});

test("cada necessidade vira uma linha, com sinais vitais por último e IMC calculado", () => {
  const linhas = buildEvolution(ficha).split("\n");

  expect(linhas).toContain("Sono e repouso: Sonolenta, Dificuldade para acordar.");
  expect(linhas).toContain("Regulação imunológica: Imunização completa.");
  expect(linhas.at(-1)).toBe(
    "Sinais vitais/antropometria: FR (respiração) 17 rpm, PA 110x90 mmHg, Peso 59 Kg, Estatura 158 cm, IMC 23.63.",
  );
  // Ordem do instrumento: sono antes de imunológica, e vitais depois das duas.
  expect(linhas.findIndex((l) => l.startsWith("Sono e repouso"))).toBeLessThan(
    linhas.findIndex((l) => l.startsWith("Regulação imunológica")),
  );
});

test("seções sem nada marcado não aparecem", () => {
  const texto = buildEvolution(ficha);
  expect(texto).not.toContain("Comunicação:");
  expect(texto).not.toContain("Nutrição:");
});

test("ficha vazia não gera texto", () => {
  expect(buildEvolution({})).toBe("");
});
