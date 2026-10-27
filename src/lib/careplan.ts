// NANDA-I nursing diagnoses and NIC interventions for pediatrics,
// grouped by domain, plus standard scheduling (aprazamento) options.

import { getScale, scaleBand, scaleTotal } from "@/lib/scales";

export const APRAZAMENTOS = [
  "2/2 horas",
  "4/4 horas",
  "6/6 horas",
  "8/8 horas",
  "12/12 horas",
  "Manhã",
  "Tarde",
  "Noite",
  "Diariamente",
  "Conforme prescrição médica",
  "Se necessário",
];

export interface CarePlanIntervention {
  text: string;
  schedule: string;
}

export interface CarePlanSet {
  id: string;
  diagnosis: string;
  interventions: CarePlanIntervention[];
}

export interface CareDomain {
  id: string;
  title: string;
  diagnoses: string[];
  interventions: string[];
}

export const CARE_DOMAINS: CareDomain[] = [
  {
    id: "d1",
    title: "Domínio 1 — Promoção da saúde",
    diagnoses: [
      "Engajamento diminuído em atividades de recreação",
      "Autogestão ineficaz da saúde",
    ],
    interventions: [
      "Terapia recreacional",
      "Facilitação da presença da família",
      "Promoção do envolvimento familiar",
      "Redução da ansiedade",
      "Ensino: processo da doença",
      "Ensino: medicamentos prescritos",
      "Ensino: procedimento/tratamento",
      "Educação em saúde",
      "Apoio à tomada de decisão",
    ],
  },
  {
    id: "d2",
    title: "Domínio 2 — Nutrição",
    diagnoses: [
      "Ingestão nutricional inadequada",
      "Risco de ingestão nutricional inadequada",
      "Amamentação ineficaz",
      "Deglutição prejudicada",
      "Risco de equilíbrio hidroeletrólítico prejudicado",
      "Risco de equilíbrio do volume de líquidos prejudicado",
      "Volume de líquidos excessivo",
      "Volume de líquidos inadequado",
    ],
    interventions: [
      "Controle da nutrição",
      "Monitoramento nutricional",
      "Controle do peso",
      "Planejamento da dieta",
      "Alimentação por sonda",
      "Terapia nutricional enteral",
      "Administração de nutrição parenteral total",
      "Controle hidroeletrólítico",
      "Monitorização hídrica",
      "Monitorização de eletrólitos",
      "Reposição rápida de líquidos",
      "Administração de medicamentos",
      "Aconselhamento nutricional",
      "Assistência na amamentação",
      "Terapia para deglutição",
      "Precauções contra aspiração",
      "Aspiração de vias aéreas",
      "Monitoramento respiratório",
      "Posicionamento no leito",
      "Controle de edema",
      "Monitoração de sinais vitais",
    ],
  },
  {
    id: "d3",
    title: "Domínio 3 — Eliminação e troca",
    diagnoses: [
      "Eliminação urinária prejudicada",
      "Risco de retenção urinária",
      "Incontinência urinária mista",
      "Motilidade gastrointestinal prejudicada",
      "Risco de motilidade gastrointestinal prejudicada",
      "Eliminação intestinal prejudicada",
      "Constipação funcional crônica",
      "Continência fecal prejudicada",
      "Troca de gases prejudicada",
    ],
    interventions: [
      "Controle da eliminação urinária",
      "Monitoração hídrica",
      "Cateterização urinária",
      "Observar retenção urinária",
      "Observar incontinência urinária",
      "Controle intestinal",
      "Controle da diarreia",
      "Controle de constipação",
      "Terapia com exercício",
      "Cuidado com ostomia",
      "Monitoração nutricional",
      "Controle de náusea e vômito",
      "Controle de medicamentos",
      "Controle da dor",
      "Cuidados com a pele",
      "Administração de medicamentos",
      "Monitorização de sinais vitais",
      "Oxigenoterapia",
      "Controle da ventilação mecânica",
      "Controle das vias aéreas",
      "Aspiração das vias aéreas",
      "Monitorização respiratória",
      "Assistência ventilatória",
      "Estimulação à tosse",
      "Posicionamento no leito",
      "Precauções contra aspiração",
      "Controle de infecção",
    ],
  },
  {
    id: "d4",
    title: "Domínio 4 — Atividade/repouso",
    diagnoses: [
      "Padrão de sono ineficaz",
      "Risco de padrão de sono ineficaz",
      "Mobilidade física prejudicada",
      "Risco de mobilidade física prejudicada",
      "Mobilidade no leito prejudicada",
      "Tolerância à atividade diminuída",
      "Carga excessiva de fadiga",
      "Recuperação cirúrgica prejudicada",
      "Risco de função cardiovascular prejudicada",
      "Risco de débito cardíaco diminuído",
      "Risco de pressão arterial desequilibrada",
      "Perfusão tissular periférica ineficaz",
      "Risco de perfusão tissular periférica ineficaz",
      "Padrão respiratório ineficaz",
      "Ventilação espontânea prejudicada",
      "Resposta prejudicada ao desmame ventilatório da criança",
      "Habilidade de cuidados pessoais diminuída",
      "Habilidade de alimentar-se diminuída",
      "Comportamentos ineficazes de higiene oral",
    ],
    interventions: [
      "Melhora do sono",
      "Controle do ambiente",
      "Controle da dor",
      "Redução da ansiedade",
      "Facilitação da presença da família",
      "Promoção do conforto",
      "Controle de medicamentos",
      "Terapia com exercícios: deambulação",
      "Posicionamento",
      "Assistência no autocuidado",
      "Supervisão da pele",
      "Prevenção de lesões por pressão",
      "Oxigenoterapia",
      "Monitorização respiratória",
      "Controle das vias aéreas",
      "Assistência ventilatória",
      "Controle da ventilação mecânica",
      "Estimulação à tosse",
      "Aspiração de vias aéreas",
      "Monitorização cardíaca",
      "Monitoração hídrica",
      "Monitorização hemodinâmica",
      "Monitoração circulatória",
      "Controle nutricional",
      "Monitoração de sinais vitais",
      "Monitorização da glicemia",
      "Promoção da independência",
      "Orientação aos pais",
      "Ensino: dieta prescrita",
      "Terapia para deglutição",
      "Precauções contra aspiração",
      "Assistência na amamentação, quando aplicável",
    ],
  },
  {
    id: "d5",
    title: "Domínio 5 — Percepção/cognição",
    diagnoses: [
      "Confusão aguda",
      "Risco de confusão aguda",
      "Confusão crônica",
      "Processos de pensamento conturbados",
      "Memória prejudicada",
      "Comunicação verbal prejudicada",
      "Risco de comunicação verbal prejudicada",
    ],
    interventions: [
      "Controle do ambiente",
      "Redução da ansiedade",
      "Prevenção de quedas",
      "Monitorização neurológica",
      "Controle de medicamentos",
      "Administração de medicamentos",
      "Comunicação terapêutica",
      "Melhora da comunicação: déficit da fala",
      "Controle da dor",
      "Melhora do sono",
      "Facilitação da presença da família",
      "Apoio emocional",
    ],
  },
  {
    id: "d6",
    title: "Domínio 6 — Autopercepção",
    diagnoses: [
      "Identidade pessoal conturbada",
      "Autoestima inadequada crônica",
      "Autoestima inadequada situacional",
      "Imagem corporal conturbada",
    ],
    interventions: [
      "Melhora da autoestima",
      "Melhora do autoconceito",
      "Apoio emocional",
      "Facilitação da presença da família",
      "Facilitação no processo de pesar",
    ],
  },
  {
    id: "d7",
    title: "Domínio 7 — Papéis e relacionamentos",
    diagnoses: [
      "Padrões de interação familiar conturbados",
      "Processos familiares prejudicados",
    ],
    interventions: [
      "Promoção do envolvimento familiar",
      "Facilitação da presença da família",
      "Melhora do enfrentamento",
      "Redução da ansiedade",
      "Orientação aos pais",
      "Educação em saúde",
    ],
  },
  {
    id: "d9",
    title: "Domínio 9 — Enfrentamento/tolerância ao estresse",
    diagnoses: [
      "Enfrentamento desadaptativo",
      "Ansiedade excessiva",
      "Medo excessivo",
      "Regulação ineficaz das emoções",
      "Regulação do humor prejudicada",
    ],
    interventions: [
      "Melhora no enfrentamento",
      "Apoio emocional",
      "Redução da ansiedade",
      "Facilitação do processo de pesar",
      "Terapia recreacional",
      "Apoio familiar",
      "Facilitação da presença da família",
      "Controle do humor",
      "Controle do ambiente",
      "Controle da dor",
      "Administração de medicamentos",
    ],
  },
  {
    id: "d10",
    title: "Domínio 10 — Princípios da vida",
    diagnoses: ["Bem-estar espiritual prejudicado"],
    interventions: [
      "Apoio espiritual",
      "Apoio emocional",
      "Apoio familiar",
      "Facilitação da presença da família",
      "Melhora do enfrentamento",
    ],
  },
  {
    id: "d11",
    title: "Domínio 11 — Segurança/proteção",
    diagnoses: [
      "Risco de infecção",
      "Resposta imune prejudicada",
      "Lesão por pressão na criança",
      "Risco de lesão por pressão na criança",
      "Risco de lesão do trato urinário",
      "Integridade tissular prejudicada",
      "Risco de integridade tissular prejudicada",
      "Integridade da pele prejudicada",
      "Risco de integridade da pele prejudicada",
      "Integridade da mucosa oral prejudicada",
      "Risco de integridade da mucosa oral prejudicada",
      "Risco de quedas na criança",
      "Risco de aspiração",
      "Desobstrução ineficaz das vias aéreas",
      "Risco de violência direcionada a outros",
      "Risco de comportamento autolesivo suicida",
      "Risco de comportamento autolesivo não suicida",
      "Comportamento autolesivo não suicida",
      "Risco de reação alérgica",
      "Termorregulação ineficaz",
      "Risco de termorregulação ineficaz",
      "Hipertermia",
      "Temperatura corporal diminuída",
    ],
    interventions: [
      "Controle de infecções",
      "Prevenção contra infecções",
      "Lavagem das mãos",
      "Controle de imunizações/vacinação",
      "Cuidados com feridas",
      "Prevenção de lesões por pressão",
      "Controle da pressão",
      "Supervisão da pele",
      "Mudança de decúbito",
      "Realização de curativo",
      "Monitorização de sinais de infecção",
      "Monitoramento de sinais vitais",
      "Aplicação de calor/frio",
      "Administração de medicações",
      "Controle nutricional",
      "Controle hídrico",
      "Controle da dor",
      "Manutenção da saúde oral",
      "Supervisão da pele e mucosas",
      "Cuidados com a saúde bucal",
      "Ensino: higiene oral",
      "Prevenção de quedas",
      "Controle do ambiente: segurança",
      "Identificação de risco de quedas",
      "Orientação aos pais",
      "Precauções contra aspiração",
      "Controle de vias aéreas",
      "Aspiração de vias aéreas",
      "Monitorização respiratória",
      "Oxigenoterapia",
      "Estímulo à tosse",
      "Fisioterapia respiratória",
      "Terapia para deglutição",
      "Alimentação por sonda",
      "Controle de riscos: alérgenos",
    ],
  },
  {
    id: "d12",
    title: "Domínio 12 — Conforto",
    diagnoses: [
      "Conforto físico prejudicado",
      "Dor aguda",
      "Dor crônica",
      "Rede de apoio social inadequada",
      "Solidão excessiva",
    ],
    interventions: [
      "Controle da dor",
      "Administração de medicamentos",
      "Controle do ambiente",
      "Redução da ansiedade",
      "Melhora do sono",
      "Apoio familiar",
      "Facilitação da presença da família",
      "Terapia recreacional",
      "Monitorização de sinais vitais",
      "Ensino: processo da doença",
      "Ensino: procedimento/tratamento",
    ],
  },
  {
    id: "d13",
    title: "Domínio 13 — Crescimento/desenvolvimento",
    diagnoses: [
      "Crescimento atrasado da criança",
      "Risco de crescimento atrasado na criança",
      "Desenvolvimento atrasado da criança",
      "Risco de desenvolvimento atrasado na criança",
      "Desenvolvimento motor atrasado do lactente",
      "Risco de desenvolvimento motor atrasado do lactente",
      "Resposta ineficaz de sucção-deglutição do lactente",
    ],
    interventions: [
      "Monitorização do crescimento",
      "Monitorização do desenvolvimento",
      "Controle nutricional",
      "Terapia para deglutição",
      "Precauções contra aspiração",
      "Controle do peso",
      "Monitorização hídrica",
      "Ensino: nutrição",
      "Orientação aos pais",
      "Apoio familiar",
      "Promoção do desenvolvimento infantil",
      "Estimulação cognitiva",
      "Terapia com exercícios, quando indicada",
    ],
  },
];

export function domainForDiagnosis(diagnosis: string): CareDomain | undefined {
  return CARE_DOMAINS.find((d) => d.diagnoses.includes(diagnosis));
}

export function newCarePlanSet(): CarePlanSet {
  return {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `set-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    diagnosis: "",
    interventions: [],
  };
}

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

/**
 * Monta o texto da evolução de enfermagem a partir dos dados da ficha.
 * Recebe o FormData do paciente como record genérico para evitar
 * dependência circular com form-schema.
 */
export function buildEvolution(data: Record<string, unknown>): string {
  const lines: string[] = [];
  const hoje = new Date().toLocaleDateString("pt-BR");

  lines.push(`Evolução de enfermagem — ${hoje}`);
  lines.push("");

  const nome = str(data.nome);
  const leito = str(data.leito);
  const idade = str(data.idade);
  const head: string[] = [];
  if (nome) head.push(`Paciente ${nome}`);
  if (idade) head.push(`${idade}`);
  if (leito) head.push(`leito ${leito}`);
  if (head.length > 0) lines.push(`${head.join(", ")}.`);

  const motivo = str(data.motivo_descricao);
  if (motivo) lines.push(`Motivo do internamento: ${motivo}.`);
  const queixas = str(data.queixas_atuais);
  if (queixas) lines.push(`Queixas atuais: ${queixas}.`);

  const vitais: string[] = [];
  const pushVital = (label: string, key: string, suffix: string) => {
    const v = str(data[key]);
    if (v) vitais.push(`${label} ${v} ${suffix}`);
  };
  pushVital("FR", "fr", "rpm");
  pushVital("FC", "fc", "bpm");
  pushVital("PA", "pa", "mmHg");
  pushVital("Temp", "temp", "°C");
  pushVital("SatO2", "saturacao", "%");
  if (vitais.length > 0) lines.push(`Sinais vitais: ${vitais.join(", ")}.`);

  const escalas = data.escalas;
  if (escalas && typeof escalas === "object" && !Array.isArray(escalas)) {
    const scaleLines: string[] = [];
    for (const [id, val] of Object.entries(
      escalas as Record<string, Record<string, number>>,
    )) {
      const scale = getScale(id);
      if (!scale) continue;
      const total = scaleTotal(scale, val);
      if (total === null) continue;
      const band = scaleBand(scale, total);
      const short = scale.title.split("—")[0].trim();
      scaleLines.push(
        `${short}: ${total} pts${band ? ` — ${band.label}` : ""}${band?.detail ? `. ${band.detail}` : ""}`,
      );
    }
    if (scaleLines.length > 0) {
      lines.push("");
      lines.push("Escalas:");
      lines.push(...scaleLines);
    }
  }

  const plano = data.careplan;
  const sets = Array.isArray(plano)
    ? (plano as CarePlanSet[]).filter((s) => s.diagnosis.trim() !== "")
    : [];
  if (sets.length > 0) {
    lines.push("");
    lines.push("Diagnósticos de enfermagem e intervenções:");
    sets.forEach((s, i) => {
      lines.push(`${i + 1}. ${s.diagnosis}`);
      for (const it of s.interventions) {
        lines.push(`   - ${it.text} (${it.schedule})`);
      }
    });
  }

  const extras = str(data.anotacoes_extras);
  if (extras) {
    lines.push("");
    lines.push(`Observações: ${extras}`);
  }

  const enfermeiro = str(data.enfermeiro_nome);
  const coren = str(data.coren);
  if (enfermeiro || coren) {
    lines.push("");
    lines.push(
      [enfermeiro, coren ? `COREN ${coren}` : ""].filter(Boolean).join(" — "),
    );
  }

  return lines.join("\n");
}
