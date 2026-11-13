// Form schema for "Instrumento de Coleta de Dados — Pediatria"
// Maps every question in the PDF to a structured field definition.

import type { ScaleValue } from "@/lib/scales";
import type { CarePlanSet } from "@/lib/careplan";

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "date"
  | "radio"
  | "chips" // multi-select pills
  | "scale" // interactive scored clinical scale
  | "scales" // optional per-patient set of scored scales
  | "careplan"; // repeatable diagnosis + interventions sets

export interface FormField {
  key: string;
  label: string;
  type: FieldType;
  options?: string[];
  placeholder?: string;
  suffix?: string;
  width?: "full" | "half" | "third";
  scaleId?: string;
  /** Valor derivado de outros campos: nao e editavel nem salvo. */
  computed?: ComputedFieldId;
  /** Dado do paciente, nunca uma resposta padrao do enfermeiro. */
  personal?: boolean;
}

/** Campos calculados a partir do resto da ficha. */
export type ComputedFieldId = "imc";

export interface FormSection {
  id: string;
  title: string;
  subtitle?: string;
  /** Secao inteira de dados do paciente: fica fora das respostas padrao. */
  personal?: boolean;
  fields: FormField[];
}

const SIM_NAO = ["SIM", "NÃO"];

export const FORM_SECTIONS: FormSection[] = [
  {
    id: "identificacao",
    personal: true,
    title: "Identificação",
    fields: [
      { key: "nome", label: "Nome", type: "text", width: "full" },
      { key: "leito", label: "Leito", type: "text", width: "third" },
      { key: "prontuario", label: "Nº do prontuário", type: "text", width: "third" },
      { key: "data_nasc", label: "Data de nascimento", type: "date", width: "third" },
      { key: "idade", label: "Idade", type: "text", width: "third" },
      {
        key: "sexo",
        label: "Sexo",
        type: "radio",
        options: ["Feminino", "Masculino"],
        width: "third",
      },
      { key: "raca", label: "Raça", type: "text", width: "third" },
      { key: "escolaridade", label: "Escolaridade", type: "text", width: "half" },
      { key: "procedencia", label: "Procedência", type: "text", width: "half" },
      { key: "responsavel_nome", label: "Nome do responsável", type: "text", width: "half" },
      {
        key: "responsavel_escolaridade",
        label: "Escolaridade do responsável",
        type: "text",
        width: "half",
      },
    ],
  },
  {
    id: "historico",
    personal: true,
    title: "Histórico pregresso / obstétrico",
    fields: [{ key: "historico_texto", label: "Descrição", type: "textarea", width: "full" }],
  },
  {
    id: "internamento",
    personal: true,
    title: "Motivo do internamento",
    fields: [
      { key: "data_admissao", label: "Data de admissão", type: "date", width: "third" },
      { key: "motivo_descricao", label: "Motivo do internamento", type: "textarea", width: "full" },
      { key: "queixas_atuais", label: "Queixas atuais do dia", type: "textarea", width: "full" },
    ],
  },
  {
    id: "sinais_vitais",
    personal: true,
    title: "Sinais vitais / antropometria",
    fields: [
      { key: "fr", label: "FR (respiração)", type: "number", suffix: "rpm", width: "third" },
      { key: "p", label: "Pulso", type: "number", suffix: "bpm", width: "third" },
      { key: "fc", label: "FC", type: "number", suffix: "bpm", width: "third" },
      { key: "pa", label: "PA", type: "text", suffix: "mmHg", width: "third" },
      { key: "temp", label: "Temperatura", type: "number", suffix: "°C", width: "third" },
      { key: "saturacao", label: "Saturação", type: "number", suffix: "%", width: "third" },
      { key: "peso", label: "Peso", type: "number", suffix: "Kg", width: "third" },
      { key: "estatura", label: "Estatura", type: "number", suffix: "cm", width: "third" },
      { key: "imc", label: "IMC", type: "number", width: "third", computed: "imc" },
    ],
  },
  {
    id: "sono",
    title: "Necessidade de sono e repouso",
    fields: [
      { key: "horas_sono", label: "Horas de sono", type: "text", width: "third" },
      {
        key: "sono_estado",
        label: "Estado",
        type: "chips",
        options: [
          "Ativa",
          "Sonolenta",
          "Distúrbios respiratórios do sono",
          "Dificuldade para acordar",
          "Atividade noturna",
          "Problemas para adormecer",
          "Sonambulismo",
          "Terror noturno",
        ],
      },
      {
        key: "sono_caracteristicas",
        label: "Características do sono",
        type: "text",
        width: "full",
      },
      { key: "dorme_bem", label: "Dorme bem?", type: "radio", options: SIM_NAO, width: "half" },
      { key: "dorme_bem_motivo", label: "Motivo (se não)", type: "text", width: "half" },
    ],
  },
  {
    id: "percepcao",
    title: "Necessidade de percepção",
    fields: [
      {
        key: "percepcao_chips",
        label: "Alterações",
        type: "chips",
        options: ["Sensação tátil comprometida"],
      },
      { key: "gustacao", label: "Condição da gustação", type: "text", width: "full" },
      { key: "dor", label: "Dor", type: "radio", options: SIM_NAO, width: "third" },
      { key: "dor_local", label: "Localização", type: "text", width: "third" },
      { key: "dor_intensidade", label: "Intensidade (0-10)", type: "text", width: "third" },
      {
        key: "olhos",
        label: "Olhos",
        type: "radio",
        options: ["Simétricos", "Assimétricos"],
        width: "half",
      },
      { key: "conjuntivas", label: "Aspecto das conjuntivas", type: "text", width: "half" },
      {
        key: "acuidade_visual",
        label: "Acuidade visual",
        type: "radio",
        options: ["Preservada", "Prejudicada"],
        width: "half",
      },
      {
        key: "audicao",
        label: "Condição da audição",
        type: "radio",
        options: ["Normal", "Diminuída"],
        width: "half",
      },
    ],
  },
  {
    id: "neurologica",
    title: "Necessidade de regulação neurológica",
    fields: [
      {
        key: "nivel_consciencia",
        label: "Nível de consciência",
        type: "chips",
        options: [
          "Consciente",
          "Inconsciente",
          "Confusão",
          "Desorientação",
          "Letargia",
          "Obnubilação",
          "Torpor",
          "Coma",
          "Estado vegetativo",
        ],
      },
      {
        key: "responde_estimulos",
        label: "Responde a estímulos",
        type: "chips",
        options: ["Verbais", "Sensitivos", "Dolorosos"],
      },
      {
        key: "convulsoes",
        label: "Crises convulsivas",
        type: "radio",
        options: SIM_NAO,
        width: "third",
      },
      { key: "convulsoes_tipo", label: "Tipo", type: "text", width: "third" },
      { key: "convulsoes_frequencia", label: "Frequência", type: "text", width: "third" },
    ],
  },
  {
    id: "integridade",
    title: "Integridade física / regulação térmica",
    fields: [
      {
        key: "mucosa",
        label: "Mucosa",
        type: "chips",
        options: ["Úmida", "Ressecada", "Hipocorada", "Íntegra"],
      },
      { key: "mucosa_outras", label: "Outras alterações da mucosa", type: "text", width: "full" },
      {
        key: "pele_coloracao",
        label: "Coloração da pele",
        type: "chips",
        options: [
          "Normocorada",
          "Hipocorada",
          "Hiperemiada",
          "Ictérica",
          "Manchas",
          "Hidratada",
          "Ressecada",
          "Prurido",
        ],
      },
      {
        key: "pele_condicoes",
        label: "Condições de pele",
        type: "chips",
        options: [
          "Nódulo",
          "Tumor",
          "Bolha",
          "Pústula",
          "Equimose",
          "Hematoma",
          "Petéquias",
          "Erisipela",
          "Celulite",
        ],
      },
      { key: "outras_lesoes", label: "Outras lesões", type: "text", width: "half" },
      {
        key: "localizacao_alteracoes",
        label: "Localização das alterações",
        type: "text",
        width: "half",
      },
      {
        key: "turgor",
        label: "Turgor e elasticidade",
        type: "radio",
        options: ["Normal", "Diminuído"],
        width: "half",
      },
      {
        key: "temperatura_corporal",
        label: "Temperatura corporal",
        type: "chips",
        options: [
          "Normotermia",
          "Febre nos últimos 3 dias",
          "Hipotermia",
          "Hipertermia",
          "Tremores",
          "Calafrios",
          "Sudorese",
        ],
      },
    ],
  },
  {
    id: "hidratacao",
    title: "Hidratação e regulação hídrica/eletrolítica",
    fields: [
      {
        key: "hidratacao_chips",
        label: "Estado",
        type: "chips",
        options: ["Hidratação", "Desidratação", "Sede", "Náusea", "Vômito", "Edema", "Anasarca"],
      },
      { key: "edema_local", label: "Local do edema", type: "text", width: "half" },
      {
        key: "fontanela",
        label: "Fontanela",
        type: "radio",
        options: ["Normal", "Abaulada", "Deprimida"],
        width: "half",
      },
    ],
  },
  {
    id: "cuidado_corporal",
    title: "Cuidado corporal",
    fields: [
      {
        key: "higiene",
        label: "Higiene",
        type: "radio",
        options: ["Preservada", "Prejudicada"],
        width: "half",
      },
      { key: "higiene_onde", label: "Onde está prejudicada", type: "text", width: "half" },
      {
        key: "autocuidado",
        label: "Capacidade para autocuidado",
        type: "radio",
        options: SIM_NAO,
        width: "half",
      },
      {
        key: "higiene_bucal",
        label: "Higiene bucal",
        type: "chips",
        options: [
          "Preservada",
          "Prejudicada",
          "Cárie",
          "Gengivite",
          "Dentes quebrados",
          "Mau hálito",
          "Língua saburrosa",
        ],
      },
      { key: "bucal_outras", label: "Outras alterações bucais", type: "text", width: "full" },
      {
        key: "couro_cabeludo",
        label: "Couro cabeludo",
        type: "chips",
        options: ["Limpo", "Sujo", "Pediculose", "Seborreia", "Alopecia"],
      },
      {
        key: "couro_outras",
        label: "Outras alterações do couro cabeludo",
        type: "text",
        width: "full",
      },
    ],
  },
  {
    id: "oxigenacao",
    title: "Oxigenação",
    fields: [
      {
        key: "oxig_chips",
        label: "Sinais",
        type: "chips",
        options: [
          "Cianose de extremidade",
          "Cianose central",
          "Dor precordial",
          "Tosse cheia",
          "Tosse seca",
          "Obstrução nasal",
          "Rinorreia",
        ],
      },
      {
        key: "tosse_caracteristicas",
        label: "Características da tosse",
        type: "text",
        width: "full",
      },
      {
        key: "respiracao",
        label: "Respiração",
        type: "chips",
        options: [
          "Eupneico",
          "Dispneia",
          "Ortopneia",
          "Taquipneia",
          "Bradipneia",
          "Kussmaul",
          "Cheyne-Stokes",
          "Biot",
          "Paradoxal",
          "Agonizante",
          "Hiperventilação",
          "Hipoventilação",
          "Batimento de asa de nariz",
          "Tiragem intercostal",
          "Superficial",
        ],
      },
      {
        key: "ausculta_pulmonar",
        label: "Ausculta pulmonar",
        type: "chips",
        options: [
          "MV presentes",
          "MV ausentes",
          "MV diminuídos",
          "Estridor",
          "Sibilo",
          "Ronco",
          "Estertor fino/crepto",
          "Estertor grosso",
        ],
      },
      {
        key: "oxigenoterapia",
        label: "Oxigenoterapia",
        type: "radio",
        options: SIM_NAO,
        width: "third",
      },
      { key: "oxigenoterapia_qual", label: "Qual?", type: "text", width: "third" },
      { key: "fio2", label: "FiO₂", type: "text", width: "third" },
    ],
  },
  {
    id: "vascular",
    title: "Regulação vascular",
    fields: [
      {
        key: "preenchimento_capilar",
        label: "Tempo de preenchimento capilar",
        type: "radio",
        options: ["Preservado <3s", "Prejudicado >3s"],
        width: "half",
      },
      {
        key: "sensacoes_vasc",
        label: "Sensações",
        type: "chips",
        options: ["Parestesia", "Queimação"],
      },
      {
        key: "rede_vascular",
        label: "Rede vascular periférica",
        type: "chips",
        options: [
          "Preservada",
          "Comprometida",
          "Pulso filiforme",
          "Veias distendidas",
          "Baqueteamento digital",
          "Ictus cordis",
        ],
      },
      {
        key: "ausculta_cardiaca",
        label: "Ausculta cardíaca",
        type: "chips",
        options: ["Rítmica", "BCN em 2T (B1 e B2)", "Presença de B3", "Presença de B4", "Sopro"],
      },
      {
        key: "dispositivos_vasc",
        label: "Dispositivos",
        type: "chips",
        options: ["AVP", "AVC", "PICC", "PAI"],
      },
      { key: "dispositivos_outros", label: "Outros dispositivos", type: "text", width: "full" },
    ],
  },
  {
    id: "nutricao",
    title: "Nutrição",
    fields: [
      {
        key: "estado_nutricional",
        label: "Estado nutricional",
        type: "chips",
        options: [
          "Peso adequado",
          "Abaixo do peso",
          "Desnutrido",
          "Sobrepeso",
          "Obesidade",
          "Deglutição ineficaz",
          "Sucção ineficaz",
        ],
      },
      { key: "intolerancia", label: "Intolerância alimentar", type: "text", width: "full" },
      {
        key: "sintomas_dig",
        label: "Sintomas digestivos",
        type: "chips",
        options: ["Pirose", "Dores epigástricas", "Odinofagia", "Refluxo gástrico"],
      },
      {
        key: "aceitacao",
        label: "Aceitação alimentar",
        type: "radio",
        options: ["Boa", "Regular", "Insuficiente"],
        width: "half",
      },
      {
        key: "via_alimentar",
        label: "Via de administração",
        type: "chips",
        options: ["Oral", "SNG", "SNE", "GTT", "Parenteral"],
      },
      { key: "via_outras", label: "Outras vias", type: "text", width: "full" },
    ],
  },
  {
    id: "eliminacao",
    title: "Eliminação",
    fields: [
      { key: "vesical_freq", label: "Vesical — frequência", type: "text", width: "half" },
      { key: "vesical_carac", label: "Vesical — características", type: "text", width: "half" },
      {
        key: "vesical_chips",
        label: "Alterações vesicais",
        type: "chips",
        options: ["Retenção de urina", "Lesão no órgão genital"],
      },
      {
        key: "intestinal_chips",
        label: "Intestinal",
        type: "chips",
        options: ["Função preservada", "Constipado", "Diarreia"],
      },
      { key: "constipado_dias", label: "Dias constipado", type: "text", width: "third" },
      { key: "diarreia_freq", label: "Frequência diarreia", type: "text", width: "third" },
      {
        key: "fezes_aspecto",
        label: "Aspecto das fezes",
        type: "chips",
        options: ["Normal", "Ressecadas", "Pastosa", "Líquida"],
      },
      {
        key: "abdome",
        label: "Abdome",
        type: "chips",
        options: [
          "Plano",
          "Flácido",
          "Tenso",
          "Distendido",
          "Escavado",
          "Globoso",
          "Presença de massa",
        ],
      },
      { key: "massa_local", label: "Localização da massa", type: "text", width: "full" },
      {
        key: "som_abdominal",
        label: "Som",
        type: "chips",
        options: ["Maciço", "Submaciço", "Timpânico"],
      },
      {
        key: "dispositivos_elim",
        label: "Dispositivos",
        type: "chips",
        options: ["Sonda vesical de alívio", "Sonda vesical de demora"],
      },
      { key: "dispositivos_elim_outros", label: "Outros", type: "text", width: "full" },
    ],
  },
  {
    id: "atividade",
    title: "Atividade física / locomoção e motilidade",
    fields: [
      {
        key: "movimento",
        label: "Movimento",
        type: "chips",
        options: [
          "Movimento adequado",
          "Não movimenta membros",
          "Restrição de movimento",
          "Movimentação não intencional",
          "Atrofia",
          "Deficiência física",
          "Deambula",
          "Não deambula",
        ],
      },
      {
        key: "restricao_onde",
        label: "Restrição/Não deambula — motivo/local",
        type: "text",
        width: "full",
      },
      {
        key: "ossea_chips",
        label: "Alterações ósseas/coluna",
        type: "chips",
        options: ["Alterações ósseas", "Desvio de coluna"],
      },
      { key: "ossea_local", label: "Local/características", type: "text", width: "full" },
      {
        key: "exercicio",
        label: "Pratica exercício?",
        type: "radio",
        options: SIM_NAO,
        width: "third",
      },
      { key: "ativo", label: "É ativo?", type: "radio", options: SIM_NAO, width: "third" },
      {
        key: "cabeca_firme",
        label: "Cabeça firme e alinhada ao tronco?",
        type: "radio",
        options: SIM_NAO,
        width: "third",
      },
      {
        key: "forca_muscular",
        label: "Força muscular",
        type: "chips",
        options: ["Adequada para idade", "Hipertonia", "Hipotonia"],
      },
      { key: "forca_local", label: "Localização", type: "text", width: "full" },
    ],
  },
  {
    id: "seguranca",
    title: "Segurança/amor e aceitação gregária",
    fields: [
      {
        key: "comportamento",
        label: "Comportamento",
        type: "chips",
        options: [
          "Calmo/relaxado",
          "Socializa/interage",
          "Hiperatividade",
          "Irritabilidade",
          "Agressividade",
          "Déficit de atenção",
          "Apatia",
          "Ansiedade",
          "Medo",
          "Depressão",
          "Problemas desafiadores de oposição",
        ],
      },
    ],
  },
  {
    id: "comunicacao",
    title: "Comunicação",
    fields: [
      {
        key: "disturbio_fala",
        label: "Distúrbio da fala",
        type: "chips",
        options: ["Mutismo", "Afasia"],
      },
      {
        key: "compreende",
        label: "Compreende comandos",
        type: "chips",
        options: ["Verbais", "Não verbais"],
      },
      {
        key: "linguagem",
        label: "Linguagem da criança",
        type: "chips",
        options: ["Verbal", "Não verbal"],
      },
    ],
  },
  {
    id: "imunologica",
    title: "Regulação imunológica",
    fields: [
      {
        key: "imunizacao",
        label: "Imunização",
        type: "radio",
        options: ["Completa", "Incompleta"],
        width: "half",
      },
      { key: "imunizacao_obs", label: "Observações de imunização", type: "text", width: "half" },
      { key: "alergias", label: "Alergias", type: "radio", options: SIM_NAO, width: "third" },
      { key: "alergias_quais", label: "Quais alergias", type: "text", width: "third" },
      {
        key: "doencas_imuno",
        label: "Doenças imunológicas",
        type: "radio",
        options: SIM_NAO,
        width: "third",
      },
      { key: "doencas_imuno_quais", label: "Quais", type: "text", width: "full" },
    ],
  },
  {
    id: "escalas",
    title: "Escalas",
    subtitle:
      "Aplique só as escalas que o seu serviço usa para este paciente — os resultados entram na evolução",
    fields: [{ key: "escalas", label: "Escalas aplicadas", type: "scales" }],
  },
  {
    id: "plano_cuidado",
    title: "Diagnósticos e intervenções",
    subtitle: "Diagnósticos NANDA-I com intervenções NIC e aprazamento",
    fields: [{ key: "careplan", label: "Plano de cuidado", type: "careplan" }],
  },
  {
    id: "evolucao",
    title: "Evolução",
    subtitle: "Texto montado automaticamente a partir do que você preencheu — ajuste à vontade",
    fields: [
      { key: "evolucao_gerada", label: "Evolução de enfermagem", type: "textarea", width: "full" },
    ],
  },
  {
    id: "extras",
    title: "Anotações e assinatura",
    fields: [
      { key: "anotacoes_extras", label: "Anotações extras", type: "textarea", width: "full" },
      {
        key: "diagnosticos_nanda",
        label: "Diagnósticos (NANDA-I)",
        type: "textarea",
        width: "full",
      },
      { key: "resultados_noc", label: "Resultados (NOC)", type: "textarea", width: "full" },
      { key: "intervencoes_nic", label: "Intervenções (NIC)", type: "textarea", width: "full" },
      { key: "enfermeiro_nome", label: "Enfermeiro(a)", type: "text", width: "third" },
      { key: "coren", label: "COREN", type: "text", width: "third" },
      { key: "assinatura_data", label: "Data", type: "date", width: "third", personal: true },
    ],
  },
];

export type FormValue = string | string[] | ScaleValue | CarePlanSet[] | Record<string, ScaleValue>;

export type FormData = Record<string, FormValue>;

export function emptyFormData(): FormData {
  const d: FormData = {};
  for (const s of FORM_SECTIONS) {
    for (const f of s.fields) {
      if (f.computed) continue;
      if (f.type === "chips" || f.type === "careplan") d[f.key] = [];
      else if (f.type === "scale" || f.type === "scales") d[f.key] = {};
      else d[f.key] = "";
    }
  }
  return d;
}

/** Tipos que sao sempre avaliacao do paciente, nunca resposta padrao. */
const TIPOS_POR_PACIENTE: FieldType[] = ["scale", "scales", "careplan"];

const podeSerPadrao = (f: FormField) =>
  !f.personal && !f.computed && !TIPOS_POR_PACIENTE.includes(f.type);

/** Secoes exibidas na tela de respostas padrao, ja sem os campos do paciente. */
export const DEFAULTABLE_SECTIONS: FormSection[] = FORM_SECTIONS.filter((s) => !s.personal)
  .map((s) => ({ ...s, fields: s.fields.filter(podeSerPadrao) }))
  .filter((s) => s.fields.length > 0);

export const DEFAULTABLE_KEYS = new Set(
  DEFAULTABLE_SECTIONS.flatMap((s) => s.fields.map((f) => f.key)),
);
