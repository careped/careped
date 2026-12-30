// Form schema for "Instrumento de Coleta de Dados — Pediatria"
// Maps every question in the PDF to a structured field definition.
//
// A numeracao das secoes acompanha a revisao do instrumento feita pela equipe
// de enfermagem (documento "Alteracoes do app CarePed"): 24 secoes, na ordem
// em que aparecem no papel.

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
  /** Normalizacao aplicada ao sair do campo. */
  transform?: "iniciais";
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

/**
 * Campo de observacoes livre no fim de quase toda secao. Pedido recorrente na
 * avaliacao de usabilidade: o texto entra na evolucao junto com a secao.
 * Sempre `personal`, porque observacao de um paciente nao e resposta padrao.
 */
const observacoes = (secaoId: string): FormField => ({
  key: `obs_${secaoId}`,
  label: "Observações",
  type: "textarea",
  width: "full",
  personal: true,
});

export const FORM_SECTIONS: FormSection[] = [
  // 1
  {
    id: "identificacao",
    personal: true,
    title: "Identificação",
    fields: [
      {
        key: "nome",
        label: "Iniciais do nome",
        type: "text",
        width: "full",
        placeholder: "Ex.: M. L. H. D. C.",
        transform: "iniciais",
      },
      { key: "leito", label: "Leito", type: "text", width: "third" },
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
      {
        key: "responsavel_nome",
        label: "Iniciais do responsável",
        type: "text",
        width: "half",
        placeholder: "Ex.: A. C. S.",
        // O nome do responsável identifica a criança tão bem quanto o dela.
        transform: "iniciais",
      },
      {
        key: "responsavel_escolaridade",
        label: "Escolaridade do responsável",
        type: "text",
        width: "half",
      },
    ],
  },
  // 2
  {
    id: "historico",
    personal: true,
    title: "Histórico do paciente",
    fields: [
      {
        key: "historico_texto",
        label: "Histórico da doença atual",
        type: "textarea",
        width: "full",
      },
      {
        key: "historico_obstetrico",
        label: "Histórico obstétrico/neonatal",
        type: "textarea",
        width: "full",
      },
    ],
  },
  // 3
  {
    id: "internamento",
    personal: true,
    title: "Motivo do internamento",
    fields: [
      { key: "data_admissao", label: "Data de admissão", type: "date", width: "third" },
      { key: "motivo_descricao", label: "Motivo do internamento", type: "textarea", width: "full" },
      { key: "queixas_atuais", label: "Queixas atuais do dia", type: "textarea", width: "full" },
      observacoes("internamento"),
    ],
  },
  // 4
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
      observacoes("sinais_vitais"),
    ],
  },
  // 5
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
          "Insônia",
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
      {
        key: "psicotropicos",
        label: "Usa medicamentos psicotrópicos?",
        type: "radio",
        options: SIM_NAO,
        width: "half",
      },
      { key: "dorme_bem", label: "Dorme bem?", type: "radio", options: SIM_NAO, width: "half" },
      { key: "dorme_bem_motivo", label: "Motivo (se não)", type: "text", width: "full" },
      observacoes("sono"),
    ],
  },
  // 6
  {
    id: "percepcao",
    title: "Necessidade de percepção sensorial",
    fields: [
      {
        key: "percepcao_visual",
        label: "Visual",
        type: "chips",
        options: [
          "Acuidade visual normal",
          "Acuidade visual diminuída",
          "Olhos simétricos",
          "Olhos assimétricos",
          "Fotofobia",
          "Uso de óculos",
          "Pupilas fotoreagentes",
          "Pupilas não fotoreagentes",
          "Isocóricas",
          "Anisocóricas",
          "Midríase",
          "Miose",
          "Cegueira",
        ],
      },
      { key: "conjuntivas", label: "Aspecto das conjuntivas", type: "text", width: "half" },
      { key: "visual_outras", label: "Outras alterações visuais", type: "text", width: "half" },
      {
        key: "percepcao_auditiva",
        label: "Auditiva",
        type: "chips",
        options: [
          "Resposta aos estímulos sonoros",
          "Dificuldade auditiva",
          "Zumbido",
          "Uso de aparelho auditivo",
        ],
      },
      { key: "auditiva_outras", label: "Outras alterações auditivas", type: "text", width: "full" },
      {
        key: "percepcao_olfativa",
        label: "Olfativa",
        type: "chips",
        options: ["Capacidade de identificar odores", "Redução ou ausência do olfato"],
      },
      { key: "olfativa_outras", label: "Outras alterações olfativas", type: "text", width: "full" },
      {
        key: "percepcao_gustativa",
        label: "Gustativa",
        type: "chips",
        options: [
          "Identificação de sabores efetiva",
          "Alteração do paladar",
          "Ausência do paladar",
        ],
      },
      {
        key: "gustativa_outras",
        label: "Outras alterações gustativas",
        type: "text",
        width: "full",
      },
      {
        key: "percepcao_tatil",
        label: "Tátil",
        type: "chips",
        options: [
          "Sensibilidade tátil diminuída",
          "Sensibilidade ao toque",
          "Dormência",
          "Formigamento",
        ],
      },
      { key: "tatil_outras", label: "Outras alterações táteis", type: "text", width: "full" },
      { key: "dor", label: "Dor", type: "radio", options: SIM_NAO, width: "half" },
      { key: "dor_local", label: "Localização da dor", type: "text", width: "half" },
      { key: "dor_intensidade", label: "Intensidade (0-10)", type: "text", width: "third" },
      { key: "dor_duracao", label: "Duração", type: "text", width: "third" },
      { key: "dor_caracteristicas", label: "Características da dor", type: "text", width: "third" },
      { key: "dor_outras", label: "Outras alterações dolorosas", type: "text", width: "full" },
      observacoes("percepcao"),
    ],
  },
  // 7
  {
    id: "neurologica",
    title: "Necessidade de regulação neurológica",
    fields: [
      {
        key: "nivel_consciencia",
        label: "Nível de consciência",
        type: "chips",
        options: [
          "Orientado",
          "Confuso",
          "Desorientado",
          "Letárgico",
          "Obnubilado",
          "Torporoso",
          "Comatoso",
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
      {
        key: "rigidez_nuca",
        label: "Rigidez de nuca",
        type: "radio",
        options: SIM_NAO,
        width: "half",
      },
      {
        key: "reflexos",
        label: "Reflexos",
        type: "radio",
        options: ["Normais", "Alterados"],
        width: "half",
      },
      { key: "reflexos_quais", label: "Se alterados, quais?", type: "text", width: "full" },
      observacoes("neurologica"),
    ],
  },
  // 8
  {
    id: "integridade",
    title: "Integridade física e cutâneo-mucosa / regulação térmica",
    fields: [
      {
        key: "cabeca",
        label: "Cabeça",
        type: "chips",
        options: [
          "Normocefalia",
          "Microcefalia",
          "Macrocefalia",
          "Assimetria craniana",
          "Deformidades",
          "Abaulamentos",
          "Depressões",
          "Massas ou nódulos",
          "Hematomas",
        ],
      },
      {
        key: "cabeca_outras",
        label: "Outras alterações da cabeça e localização",
        type: "text",
        width: "full",
      },
      {
        key: "fontanelas",
        label: "Fontanelas",
        type: "chips",
        options: [
          "Planas e normotensas",
          "Abauladas",
          "Deprimidas",
          "Tensas",
          "Fechamento precoce",
          "Fechamento tardio",
        ],
      },
      {
        key: "suturas_cranianas",
        label: "Suturas cranianas",
        type: "chips",
        options: ["Aproximadas", "Afastadas", "Sobrepostas", "Suspeita de fechamento precoce"],
      },
      {
        key: "perimetro_cefalico",
        label: "Perímetro cefálico",
        type: "number",
        suffix: "cm",
        width: "third",
        personal: true,
      },
      {
        key: "face",
        label: "Face",
        type: "chips",
        options: [
          "Simétrica",
          "Assimétrica",
          "Fácies habitual",
          "Fácies alterada",
          "Edema",
          "Massas ou nódulos",
          "Deformidades",
          "Alterações mandibulares",
          "Fissura labial ou palatina",
          "Aumento de volume das glândulas salivares",
        ],
      },
      {
        key: "face_descricao",
        label: "Descrição das alterações da face",
        type: "text",
        width: "full",
      },
      {
        key: "pescoco",
        label: "Pescoço",
        type: "chips",
        options: ["Simétrico", "Assimétrico", "Deformidades", "Edema", "Massas ou nódulos"],
      },
      {
        key: "pescoco_descricao",
        label: "Descrição das alterações do pescoço",
        type: "text",
        width: "full",
      },
      {
        key: "pele",
        label: "Pele",
        type: "radio",
        options: ["Íntegra", "Não íntegra"],
        width: "half",
      },
      {
        key: "pele_coloracao",
        label: "Coloração",
        type: "chips",
        options: ["Normocorada", "Hipocorada", "Cianótica", "Ictérica", "Hiperemiada"],
      },
      {
        key: "pele_hidratacao",
        label: "Hidratação",
        type: "chips",
        options: ["Hidratada", "Ressecada", "Prurido"],
      },
      {
        key: "turgor",
        label: "Turgor",
        type: "radio",
        options: ["Preservado", "Diminuído"],
        width: "half",
      },
      {
        key: "mucosa",
        label: "Mucosas",
        type: "chips",
        options: ["Íntegras", "Lesionadas", "Úmidas", "Ressecadas"],
      },
      {
        key: "pele_condicoes",
        label: "Alterações cutâneas",
        type: "chips",
        options: [
          "Escoriações",
          "Equimoses",
          "Hematomas",
          "Petéquias",
          "Eritema",
          "Exantema",
          "Dermatite",
          "Queimaduras",
          "Urticária",
          "Lesão por pressão",
          "Ferida operatória",
        ],
      },
      {
        key: "localizacao_alteracoes",
        label: "Localização e características das lesões",
        type: "text",
        width: "full",
      },
      { key: "outras_lesoes", label: "Outras lesões", type: "text", width: "full" },
      {
        key: "condicao_termica",
        label: "Condição térmica",
        type: "radio",
        options: ["Normotermia", "Hipotermia", "Febre", "Hipertermia"],
      },
      {
        key: "temperatura_corporal",
        label: "Temperatura corporal",
        type: "chips",
        options: [
          "Normotermia",
          "Hipotermia",
          "Hipertermia",
          "Tremores",
          "Calafrios",
          "Sudorese",
          "Rubor",
          "Febre nos últimos dias",
        ],
      },
      { key: "febre_dias", label: "Febre há quantos dias", type: "text", width: "half" },
      {
        key: "antitermicos",
        label: "Uso de antitérmicos",
        type: "radio",
        options: SIM_NAO,
        width: "half",
      },
      observacoes("integridade"),
    ],
  },
  // 9
  {
    id: "hidratacao",
    title: "Hidratação e regulação hídrica/eletrolítica",
    fields: [
      {
        key: "hidratacao_chips",
        label: "Estado",
        type: "chips",
        options: [
          "Hidratado",
          "Desidratado",
          "Sede",
          "Náusea",
          "Vômito",
          "Sudorese excessiva",
          "Poliúria",
          "Drenagens",
          "Anasarca",
        ],
      },
      { key: "hidratacao_outras", label: "Outras", type: "text", width: "full" },
      {
        key: "sinais_hidratacao",
        label: "Sinais clínicos de alteração da hidratação",
        type: "chips",
        options: [
          "Mucosas ressecadas",
          "Turgor cutâneo diminuído",
          "Olhos encovados",
          "Ausência de lágrimas ao choro",
          "Redução da diurese",
          "Enchimento capilar prolongado",
          "Irritabilidade",
          "Letargia",
        ],
      },
      {
        key: "godet",
        label: "Edema — sinal de Godet",
        type: "radio",
        options: ["Negativo", "Positivo"],
        width: "third",
      },
      { key: "godet_graduacao", label: "Graduação", type: "text", width: "third" },
      { key: "edema_local", label: "Localização do edema", type: "text", width: "third" },
      observacoes("hidratacao"),
    ],
  },
  // 10
  {
    id: "cuidado_corporal",
    title: "Cuidado corporal",
    fields: [
      {
        key: "higiene",
        label: "Higiene corporal",
        type: "radio",
        options: ["Preservada", "Prejudicada"],
        width: "half",
      },
      { key: "higiene_onde", label: "Onde está prejudicada", type: "text", width: "half" },
      {
        key: "tipo_banho",
        label: "Tipo de banho",
        type: "radio",
        options: ["Aspersão", "Imersão", "No leito"],
        width: "full",
      },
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
      observacoes("cuidado_corporal"),
    ],
  },
  // 11
  {
    id: "oxigenacao",
    title: "Oxigenação",
    fields: [
      {
        key: "vias_aereas",
        label: "Vias aéreas",
        type: "radio",
        options: ["Pérvias", "Parcialmente obstruídas", "Obstruídas"],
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
          "Apneia",
          "Kussmaul",
          "Cheyne-Stokes",
          "Biot",
          "Paradoxal",
          "Agonizante",
          "Hiperventilação",
          "Hipoventilação",
          "Superficial",
        ],
      },
      {
        key: "desconforto_respiratorio",
        label: "Sinais de desconforto respiratório",
        type: "chips",
        options: [
          "Ausentes",
          "Batimento de asas nasais",
          "Tiragem intercostal",
          "Tiragem subcostal",
          "Tiragem supraclavicular",
          "Tiragem de fúrcula esternal",
          "Uso de musculatura acessória",
          "Gemência expiratória",
          "Expiração prolongada",
          "Cianose de extremidades",
          "Cianose central",
          "Dor precordial",
        ],
      },
      {
        key: "tosse",
        label: "Tosse",
        type: "chips",
        options: [
          "Ausente",
          "Seca",
          "Produtiva",
          "Eficaz",
          "Ineficaz",
          "Secreção respiratória ausente",
          "Secreção respiratória presente",
        ],
      },
      {
        key: "secrecao_aspecto",
        label: "Aspecto da secreção",
        type: "chips",
        options: [
          "Seroso",
          "Mucóide",
          "Mucopurulento",
          "Purulento",
          "Sanguinolento",
          "Fluida",
          "Espessa",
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
          "Ruídos adventícios ausentes",
          "Estridor",
          "Sibilo",
          "Ronco",
          "Estertor fino/crepto",
          "Estertor grosso",
          "Atrito pleural",
        ],
      },
      {
        key: "oxigenacao_local",
        label: "Localização das alterações",
        type: "text",
        width: "full",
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
      observacoes("oxigenacao"),
    ],
  },
  // 12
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
          "Pulso cheio",
          "Pulso arrítmico",
          "Pulso alternante",
          "Pulso ausente",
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
        key: "manifestacoes_cardio",
        label: "Outras manifestações cardiovasculares",
        type: "chips",
        options: [
          "Palpitações",
          "Dor precordial",
          "Turgência jugular",
          "Sudorese aos esforços ou durante as mamadas",
          "Fadiga aos esforços",
          "Síncope",
        ],
      },
      {
        key: "manifestacoes_cardio_outras",
        label: "Outras manifestações",
        type: "text",
        width: "full",
      },
      {
        key: "dispositivos_vasc",
        label: "Dispositivos",
        type: "chips",
        options: ["AVP", "AVC", "PICC", "PAI"],
      },
      { key: "dispositivos_outros", label: "Outros dispositivos", type: "text", width: "full" },
      observacoes("vascular"),
    ],
  },
  // 13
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
          "Caquético",
          "Sobrepeso",
          "Obesidade",
          "Anorexia",
          "Deglutição ineficaz",
          "Sucção ineficaz",
        ],
      },
      { key: "intolerancia", label: "Intolerância alimentar", type: "text", width: "full" },
      {
        key: "sintomas_dig",
        label: "Sintomas digestivos",
        type: "chips",
        options: ["Pirose", "Dores epigástricas", "Odinofagia", "Refluxo gástrico", "Vômito"],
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
        options: ["Oral", "Amamentação", "Mamadeiras", "SNG", "SNE", "GTT", "Parenteral"],
      },
      { key: "via_outras", label: "Outras vias", type: "text", width: "full" },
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
      observacoes("nutricao"),
    ],
  },
  // 14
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
        options: ["Função preservada", "Constipado", "Diarreia", "Ostomia"],
      },
      { key: "ostomia_tipo", label: "Tipo de ostomia", type: "text", width: "third" },
      { key: "constipado_dias", label: "Dias constipado", type: "text", width: "third" },
      { key: "diarreia_freq", label: "Frequência diarreia", type: "text", width: "third" },
      {
        key: "fezes_aspecto",
        label: "Aspecto das fezes",
        type: "chips",
        options: ["Normal", "Ressecadas", "Pastosa", "Líquida"],
      },
      {
        key: "dispositivos_elim",
        label: "Dispositivos",
        type: "chips",
        options: ["Sonda vesical de alívio", "Sonda vesical de demora", "Fraldas"],
      },
      { key: "dispositivos_elim_outros", label: "Outros", type: "text", width: "full" },
      observacoes("eliminacao"),
    ],
  },
  // 15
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
          "Hemiplegia",
          "Paralisia",
          "Paraplegia",
          "Tetraplegia",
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
      observacoes("atividade"),
    ],
  },
  // 16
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
          "Insegurança",
          "Evita familiares",
          "Depressão",
          "Problemas desafiadores de oposição",
        ],
      },
      observacoes("seguranca"),
    ],
  },
  // 17
  {
    id: "comunicacao",
    title: "Comunicação",
    fields: [
      {
        key: "forma_comunicacao",
        label: "Forma de comunicação",
        type: "chips",
        options: [
          "Verbal-oral",
          "Escrita",
          "Gestual",
          "Expressões faciais",
          "Choro",
          "Balbucio e vocalizações",
          "Libras",
        ],
      },
      {
        key: "linguagem",
        label: "Linguagem compatível com a faixa etária",
        type: "radio",
        options: ["Sim", "Não", "Não avaliada"],
        width: "full",
      },
      {
        key: "compreende",
        label: "Compreensão de comandos",
        type: "radio",
        options: ["Preservada", "Parcial", "Prejudicada", "Não avaliável"],
        width: "full",
      },
      {
        key: "disturbio_fala",
        label: "Distúrbio da fala",
        type: "chips",
        options: ["Mutismo", "Afasia"],
      },
      observacoes("comunicacao"),
    ],
  },
  // 18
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
      observacoes("imunologica"),
    ],
  },
  // 19
  {
    id: "hormonal",
    title: "Necessidade de regulação hormonal",
    fields: [
      {
        key: "alteracoes_endocrinas",
        label: "Alterações endócrinas",
        type: "chips",
        options: [
          "Não",
          "Desconhecido",
          "Diabetes mellitus",
          "Hipotireoidismo",
          "Hipertireoidismo",
          "Distúrbios do crescimento",
          "Puberdade precoce",
          "Puberdade tardia",
          "Insuficiência adrenal",
        ],
      },
      {
        key: "alteracoes_endocrinas_outros",
        label: "Outras alterações endócrinas",
        type: "text",
        width: "full",
      },
      {
        key: "glicemia_capilar",
        label: "Glicemia capilar",
        type: "number",
        suffix: "mg/dL",
        width: "third",
        personal: true,
      },
      { key: "glicemia_horario", label: "Horário", type: "text", width: "third", personal: true },
      {
        key: "glicemia_condicao",
        label: "Condição da glicemia",
        type: "radio",
        options: ["Jejum", "Pré-prandial", "Pós-prandial", "Aleatória", "Não aferida"],
        width: "full",
      },
      {
        key: "historico_glicemico",
        label: "Histórico glicêmico",
        type: "chips",
        options: ["Histórico de hipoglicemia", "Histórico de hiperglicemia"],
      },
      {
        key: "sintomas_endocrinos",
        label: "Sinais e sintomas sugestivos de alterações endócrinas",
        type: "chips",
        options: [
          "Nenhum identificado",
          "Poliúria",
          "Polidipsia",
          "Polifagia",
          "Perda de peso inexplicada",
          "Ganho excessivo de peso",
          "Intolerância ao frio",
          "Intolerância ao calor",
          "Sudorese excessiva",
          "Tremores",
          "Fadiga",
          "Alterações do crescimento",
          "Alterações do desenvolvimento puberal",
        ],
      },
      {
        key: "sintomas_endocrinos_outros",
        label: "Outros sinais e sintomas",
        type: "text",
        width: "full",
      },
      {
        key: "desenvolvimento_puberal",
        label: "Desenvolvimento puberal",
        type: "radio",
        options: [
          "Sem alterações identificadas",
          "Suspeita de desenvolvimento precoce",
          "Suspeita de desenvolvimento tardio",
          "Não avaliado",
          "Não se aplica",
        ],
        width: "full",
      },
      {
        key: "menarca",
        label: "Menarca",
        type: "radio",
        options: ["SIM", "NÃO", "Não se aplica"],
        width: "half",
      },
      { key: "menarca_idade", label: "Idade da menarca", type: "text", width: "half" },
      {
        key: "ciclo_menstrual",
        label: "Ciclo menstrual",
        type: "radio",
        options: ["Regular", "Irregular", "Não se aplica"],
        width: "full",
      },
      observacoes("hormonal"),
    ],
  },
  // 20
  {
    id: "escalas",
    title: "Escalas",
    subtitle:
      "Aplique só as escalas que o seu serviço usa para este paciente — os resultados entram na evolução",
    fields: [{ key: "escalas", label: "Escalas aplicadas", type: "scales" }],
  },
  // 21
  {
    id: "dispositivos",
    title: "Dispositivos",
    subtitle: "Dispositivos em uso que ainda não foram registrados nas seções anteriores",
    fields: [{ key: "dispositivos_gerais", label: "Em uso", type: "textarea", width: "full" }],
  },
  // 22
  {
    id: "plano_cuidado",
    title: "Diagnósticos e intervenções",
    subtitle: "Diagnósticos NANDA-I com intervenções NIC e aprazamento",
    fields: [{ key: "careplan", label: "Plano de cuidado", type: "careplan" }],
  },
  // 23
  {
    id: "evolucao",
    title: "Evolução",
    subtitle: "Texto montado automaticamente a partir do que você preencheu — ajuste à vontade",
    fields: [
      { key: "evolucao_gerada", label: "Evolução de enfermagem", type: "textarea", width: "full" },
    ],
  },
  // 24
  {
    id: "extras",
    title: "Anotações e assinatura",
    fields: [
      { key: "anotacoes_extras", label: "Anotações extras", type: "textarea", width: "full" },
      { key: "enfermeiro_nome", label: "Enfermeiro(a)", type: "text", width: "half" },
      { key: "coren", label: "COREN", type: "text", width: "half" },
      { key: "aluno_nome", label: "Aluno(a)", type: "text", width: "half" },
      { key: "aluno_matricula", label: "Matrícula", type: "text", width: "half" },
      { key: "professor_nome", label: "Professor(a)", type: "text", width: "half" },
      { key: "professor_siape", label: "SIAPE", type: "text", width: "half" },
      { key: "assinatura_data", label: "Data", type: "date", width: "full", personal: true },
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
