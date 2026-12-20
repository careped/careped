// Monta o texto da evolução de enfermagem a partir da ficha preenchida.
//
// Formato acordado com a enfermeira:
//   1. um parágrafo de abertura com identificação, histórico e internamento;
//   2. uma linha por necessidade, na ordem do instrumento, só com o que foi marcado;
//   3. sinais vitais/antropometria sempre por último.
// Escalas e plano de cuidado vêm depois, separados, porque não fazem parte da
// narrativa clínica.

import type { CarePlanSet } from "./careplan";
import { COMPUTED_FIELDS } from "./form-data";
import { FORM_SECTIONS, type FormData, type FormField } from "./form-schema";
import { getScale, scaleBand, scaleTotal } from "./scales";

/** Necessidades na ordem em que entram na evolução, com o nome usado no texto. */
const ORDEM_NECESSIDADES: ReadonlyArray<readonly [id: string, rotulo: string]> = [
  ["sono", "Sono e repouso"],
  ["percepcao", "Percepção"],
  ["neurologica", "Neurológico"],
  ["integridade", "Integridade física/regulação térmica"],
  ["hidratacao", "Hidratação e regulação hidroeletrolítica"],
  ["cuidado_corporal", "Cuidado corporal"],
  ["oxigenacao", "Oxigenação"],
  ["vascular", "Regulação vascular"],
  ["nutricao", "Nutrição"],
  ["eliminacao", "Eliminação"],
  ["atividade", "Atividade física/locomoção e motilidade"],
  ["seguranca", "Segurança/amor e aceitação gregária"],
  ["comunicacao", "Comunicação"],
  ["imunologica", "Regulação imunológica"],
  ["hormonal", "Regulação hormonal"],
  ["dispositivos", "Dispositivos"],
  ["sinais_vitais", "Sinais vitais/antropometria"],
];

const texto = (v: unknown) => (typeof v === "string" ? v.trim() : "");

const maiuscula = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
// "Crise hipertensiva" -> "crise hipertensiva", mas "NAO" continua "NAO":
// opcoes em caixa alta sao sigla ou enfase do instrumento, nao inicio de frase.
const minuscula = (s: string) =>
  !s || s === s.toUpperCase() ? s : s[0].toLowerCase() + s.slice(1);

/** "2026-11-01" -> "01/11/2026". Datas livres passam intactas. */
function dataBR(valor: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : valor;
}

/**
 * Todo campo entra no texto com o rótulo da pergunta a que responde. Sem ele a
 * evolução ficava ambígua: "Comunicação: Verbais, Verbal" não dizia qual
 * resposta era de qual pergunta (apontado na avaliação de usabilidade).
 * - chips e textarea: rótulo + ": " + valor ("Compreende comandos: Verbais");
 * - radio: rótulo + opção ("Imunização completa");
 * - texto/número/data: rótulo + valor + unidade ("FR 17 rpm").
 */
function trechoDoCampo(campo: FormField, dados: FormData): string {
  const bruto = campo.computed ? COMPUTED_FIELDS[campo.computed](dados) : dados[campo.key];

  if (Array.isArray(bruto)) {
    return bruto.length > 0 ? `${campo.label}: ${bruto.join(", ")}` : "";
  }

  const valor = texto(bruto);
  if (!valor) return "";
  if (campo.type === "radio") return `${campo.label} ${minuscula(valor)}`;
  if (campo.type === "textarea") return `${campo.label}: ${valor}`;

  const exibido = campo.type === "date" ? dataBR(valor) : valor;
  return [campo.label, exibido, campo.suffix].filter(Boolean).join(" ");
}

function linhaDaSecao(secaoId: string, rotulo: string, dados: FormData): string {
  const secao = FORM_SECTIONS.find((s) => s.id === secaoId);
  if (!secao) return "";

  const trechos = secao.fields.map((f) => trechoDoCampo(f, dados)).filter(Boolean);
  if (trechos.length === 0) return "";

  // "; " entre campos porque cada trecho já usa vírgula entre as opções marcadas.
  return `${rotulo}: ${maiuscula(trechos.join("; "))}.`;
}

/** Parágrafo de abertura: identificação, histórico e internamento em prosa. */
function abertura(dados: FormData): string {
  const partes: string[] = [];

  const identificacao: string[] = [];
  const nome = texto(dados.nome);
  const idade = texto(dados.idade);
  const sexo = texto(dados.sexo);
  const leito = texto(dados.leito);

  if (nome) identificacao.push(nome);
  if (idade) identificacao.push(/^\d+$/.test(idade) ? `${idade} anos` : idade);
  if (sexo) identificacao.push(`sexo ${minuscula(sexo)}`);
  if (leito) identificacao.push(`leito ${leito}`);
  // As iniciais ja terminam em ponto ("M. L. C."), entao nao se acrescenta outro.
  const frase = (t: string) => (/[.!?]$/.test(t) ? t : `${t}.`);
  if (identificacao.length > 0) partes.push(frase(identificacao.join(", ")));

  const historico = texto(dados.historico_texto);
  if (historico) partes.push(frase(historico));
  const obstetrico = texto(dados.historico_obstetrico);
  if (obstetrico) partes.push(`Histórico obstétrico/neonatal: ${frase(obstetrico)}`);

  const admissao = texto(dados.data_admissao);
  const motivo = texto(dados.motivo_descricao);
  // "Admitida" / "Admitido" conforme o sexo registrado.
  const admitido = minuscula(sexo).startsWith("f") ? "Admitida" : "Admitido";
  if (admissao && motivo) {
    partes.push(`${admitido} na data de ${dataBR(admissao)} apresentando ${minuscula(motivo)}.`);
  } else if (admissao) {
    partes.push(`${admitido} na data de ${dataBR(admissao)}.`);
  } else if (motivo) {
    partes.push(`${maiuscula(motivo)}.`);
  }

  const queixas = texto(dados.queixas_atuais);
  if (queixas) partes.push(`Queixas atuais: ${minuscula(queixas)}.`);

  const obsInternamento = texto(dados.obs_internamento);
  if (obsInternamento) partes.push(`Observações: ${frase(obsInternamento)}`);

  return partes.join(" ");
}

/** Escalas aplicadas, com pontuação e faixa de risco. */
function blocoEscalas(dados: FormData): string[] {
  const escalas = dados.escalas;
  if (!escalas || typeof escalas !== "object" || Array.isArray(escalas)) return [];

  const linhas: string[] = [];
  for (const [id, valor] of Object.entries(escalas as Record<string, Record<string, number>>)) {
    const escala = getScale(id);
    if (!escala) continue;
    const total = scaleTotal(escala, valor);
    if (total === null) continue;
    const faixa = scaleBand(escala, total);
    const nome = escala.title.split(/[-:—]/)[0].trim();
    linhas.push(
      `${nome}: ${total} pts${faixa ? `, ${faixa.label}` : ""}${faixa?.detail ? `. ${faixa.detail}` : ""}`,
    );
  }

  return linhas.length > 0 ? ["", "Escalas aplicadas:", ...linhas] : [];
}

/** Diagnósticos NANDA-I com as intervenções e o aprazamento de cada um. */
function blocoPlanoDeCuidado(dados: FormData): string[] {
  const plano = dados.careplan;
  const conjuntos = Array.isArray(plano)
    ? (plano as CarePlanSet[]).filter((c) => c.diagnosis?.trim())
    : [];
  if (conjuntos.length === 0) return [];

  const linhas = ["", "Diagnósticos de enfermagem e intervenções:"];
  conjuntos.forEach((c, i) => {
    linhas.push(`${i + 1}. ${c.diagnosis}`);
    for (const intervencao of c.interventions ?? []) {
      if (intervencao.text?.trim())
        linhas.push(`   - ${intervencao.text} (${intervencao.schedule})`);
    }
  });
  return linhas;
}

export function buildEvolution(dados: FormData): string {
  const linhas: string[] = [];

  const primeiroParagrafo = abertura(dados);
  if (primeiroParagrafo) linhas.push(primeiroParagrafo);

  for (const [id, rotulo] of ORDEM_NECESSIDADES) {
    const linha = linhaDaSecao(id, rotulo, dados);
    if (linha) linhas.push(linha);
  }

  linhas.push(...blocoEscalas(dados));
  linhas.push(...blocoPlanoDeCuidado(dados));

  const observacoes = texto(dados.anotacoes_extras);
  if (observacoes) linhas.push("", `Observações: ${observacoes}`);

  const enfermeiro = texto(dados.enfermeiro_nome);
  const coren = texto(dados.coren);
  if (enfermeiro || coren) {
    linhas.push("", [enfermeiro, coren ? `COREN ${coren}` : ""].filter(Boolean).join(", "));
  }

  return linhas.join("\n");
}
