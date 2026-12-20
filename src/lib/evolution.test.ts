import { expect, test } from "bun:test";

import { buildEvolution } from "./evolution";
import type { FormData } from "./form-schema";

const ficha: FormData = {
  nome: "M. L. H. D. C.",
  idade: "25",
  sexo: "Feminino",
  leito: "2",
  historico_texto: "Histórico pessoal cirúrgico de colecistectomia",
  historico_obstetrico: "Parto a termo, sem intercorrências",
  data_admissao: "2026-11-01",
  motivo_descricao: "Crise hipertensiva",
  queixas_atuais: "Cefaleia",
  sono_estado: ["Sonolenta", "Dificuldade para acordar"],
  obs_sono: "Acordou duas vezes durante a madrugada",
  forma_comunicacao: ["Verbal-oral"],
  compreende: "Preservada",
  imunizacao: "Completa",
  fr: "17",
  pa: "110x90",
  peso: "59",
  estatura: "158",
};

test("a abertura junta identificação, histórico e internamento em um parágrafo", () => {
  const [primeira] = buildEvolution(ficha).split("\n");
  expect(primeira).toBe(
    "M. L. H. D. C., 25 anos, sexo feminino, leito 2. " +
      "Histórico pessoal cirúrgico de colecistectomia. " +
      "Histórico obstétrico/neonatal: Parto a termo, sem intercorrências. " +
      "Admitida na data de 01/11/2026 apresentando crise hipertensiva. " +
      "Queixas atuais: cefaleia.",
  );
});

test("a abertura não cita o número do prontuário, que saiu do instrumento", () => {
  expect(buildEvolution({ ...ficha, prontuario: "12A" })).not.toContain("prontuário");
});

test("cada necessidade vira uma linha, com sinais vitais por último e IMC calculado", () => {
  const linhas = buildEvolution(ficha).split("\n");

  expect(linhas).toContain(
    "Sono e repouso: Estado: Sonolenta, Dificuldade para acordar; " +
      "Observações: Acordou duas vezes durante a madrugada.",
  );
  expect(linhas).toContain("Regulação imunológica: Imunização completa.");
  expect(linhas.at(-1)).toBe(
    "Sinais vitais/antropometria: FR (respiração) 17 rpm; PA 110x90 mmHg; Peso 59 Kg; Estatura 158 cm; IMC 23.63.",
  );
  // Ordem do instrumento: sono antes de imunológica, e vitais depois das duas.
  expect(linhas.findIndex((l) => l.startsWith("Sono e repouso"))).toBeLessThan(
    linhas.findIndex((l) => l.startsWith("Regulação imunológica")),
  );
});

// Defeito relatado na avaliação de usabilidade: a linha saía "Comunicação:
// Verbais, Verbal", sem dizer de qual pergunta era cada resposta.
test("cada resposta leva junto o rótulo da pergunta a que responde", () => {
  const linhas = buildEvolution(ficha).split("\n");
  expect(linhas).toContain(
    "Comunicação: Forma de comunicação: Verbal-oral; Compreensão de comandos preservada.",
  );
});

test("seções sem nada marcado não aparecem", () => {
  const texto = buildEvolution(ficha);
  expect(texto).not.toContain("Nutrição:");
  expect(texto).not.toContain("Regulação hormonal:");
});

test("ficha vazia não gera texto", () => {
  expect(buildEvolution({})).toBe("");
});

test("iniciais que terminam em ponto nao produzem ponto dobrado na abertura", () => {
  expect(buildEvolution({ nome: "M. L. C." })).toBe("M. L. C.");
  expect(buildEvolution({ nome: "M. L. C.", leito: "4" })).toBe("M. L. C., leito 4.");
});
