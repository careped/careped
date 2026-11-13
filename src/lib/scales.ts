// Clinical scales (PEWS, Glasgow pediátrica, RASS, Humpty Dumpty, Morse,
// Braden, Fugulin, EVA) as interactive scored definitions.

export interface ScaleOption {
  label: string;
  points: number;
}

export interface ScaleItem {
  key: string;
  label: string;
  options: ScaleOption[];
}

export interface ScaleBand {
  min: number;
  max: number;
  label: string;
  detail?: string;
  tone: "ok" | "warn" | "danger";
}

export interface ScaleDef {
  id: string;
  title: string;
  description?: string;
  items: ScaleItem[];
  bands: ScaleBand[];
}

/** item key -> selected option index */
export type ScaleValue = Record<string, number>;

export function scaleTotal(scale: ScaleDef, value: ScaleValue): number | null {
  let total = 0;
  let answered = 0;
  for (const item of scale.items) {
    const idx = value[item.key];
    if (idx === undefined || idx === null) continue;
    const opt = item.options[idx];
    if (!opt) continue;
    total += opt.points;
    answered++;
  }
  return answered === 0 ? null : total;
}

export function scaleBand(scale: ScaleDef, total: number): ScaleBand | null {
  return scale.bands.find((b) => total >= b.min && total <= b.max) ?? null;
}

export const SCALES: ScaleDef[] = [
  {
    id: "pews",
    title: "PEWS — Escala de alerta precoce pediátrica",
    description: "Avaliação de deterioração clínica em crianças.",
    items: [
      {
        key: "neuro",
        label: "Estado neurológico",
        options: [
          { label: "Ativo", points: 0 },
          { label: "Sonolento / hipoativo", points: 1 },
          { label: "Irritado", points: 2 },
          { label: "Letárgico/obnubilado ou resposta à dor reduzida", points: 3 },
        ],
      },
      {
        key: "cardio",
        label: "Cardiovascular",
        options: [
          { label: "Corado ou TEC 1-2 seg", points: 0 },
          { label: "Pálido, TEC 3 seg ou FC acima do limite para a idade", points: 1 },
          { label: "Moteado, TEC 4 seg ou FC ≥ 20 bpm acima do limite", points: 2 },
          {
            label: "Acinzentado/acianótico, TEC ≥ 5 seg, FC ≥ 30 bpm acima ou bradicardia",
            points: 3,
          },
        ],
      },
      {
        key: "resp",
        label: "Respiratório",
        options: [
          { label: "FR normal para a idade, sem retração", points: 0 },
          {
            label: "FR acima do limite, musculatura acessória ou FiO₂ ≥ 30% ou 4 L/min de O₂",
            points: 1,
          },
          {
            label:
              "FR ≥ 20 rpm acima do limite, retrações subcostais/intercostais/fúrcula ou FiO₂ ≥ 40% ou 6 L/min",
            points: 2,
          },
          {
            label:
              "FR ≤ 5 rpm abaixo do limite, retrações + esterno e gemência ou FiO₂ ≥ 50% ou 8 L/min",
            points: 3,
          },
        ],
      },
      {
        key: "extra",
        label: "Fatores extras",
        options: [
          { label: "Nenhum", points: 0 },
          {
            label:
              "Nebulização nos últimos 15 min ou vômitos persistentes pós-cirurgia (≥ 3 episódios)",
            points: 2,
          },
        ],
      },
    ],
    bands: [
      {
        min: 0,
        max: 0,
        label: "Rotina",
        detail: "Manter verificação de sinais vitais a cada 6 horas.",
        tone: "ok",
      },
      {
        min: 1,
        max: 2,
        label: "Atenção",
        detail:
          "Avaliação imediata do enfermeiro. Repetir PEWS em 60 min; se persistir, comunicar médico assistente.",
        tone: "warn",
      },
      {
        min: 3,
        max: 3,
        label: "Alerta",
        detail:
          "Repetir PEWS em 30 min. Avaliação imediata do enfermeiro e comunicar médico assistente.",
        tone: "warn",
      },
      {
        min: 4,
        max: 6,
        label: "Intercorrência",
        detail: "Repetir PEWS em 20 min. Abrir chamado de intercorrência e acompanhar.",
        tone: "danger",
      },
      {
        min: 7,
        max: 99,
        label: "Fluxo de PCR",
        detail: "Acionar fluxo de parada cardiorrespiratória.",
        tone: "danger",
      },
    ],
  },
  {
    id: "glasgow",
    title: "Escala de Coma de Glasgow — pediátrica",
    description: "Opções combinam a resposta do lactente e da criança.",
    items: [
      {
        key: "ocular",
        label: "Abertura ocular",
        options: [
          { label: "Espontânea", points: 4 },
          { label: "Ao estímulo verbal", points: 3 },
          { label: "Ao estímulo doloroso", points: 2 },
          { label: "Ausente", points: 1 },
        ],
      },
      {
        key: "verbal",
        label: "Resposta verbal",
        options: [
          { label: "Balbucia/murmura — Orientada, apropriada", points: 5 },
          { label: "Choro irritável — Confusa", points: 4 },
          { label: "Choro em resposta à dor — Palavras desapropriadas", points: 3 },
          { label: "Gemidos em resposta à dor — Sons inespecíficos", points: 2 },
          { label: "Ausente", points: 1 },
        ],
      },
      {
        key: "motora",
        label: "Resposta motora",
        options: [
          { label: "Movimentos intencionais — Responde a comandos", points: 6 },
          { label: "Retirada ao toque — Localiza o estímulo doloroso", points: 5 },
          { label: "Retirada em resposta à dor", points: 4 },
          { label: "Flexão por decorticação", points: 3 },
          { label: "Extensão por descerebração", points: 2 },
          { label: "Ausente", points: 1 },
        ],
      },
    ],
    bands: [
      { min: 13, max: 15, label: "Compromisso leve", tone: "ok" },
      { min: 9, max: 12, label: "Compromisso moderado", tone: "warn" },
      {
        min: 3,
        max: 8,
        label: "Compromisso grave",
        detail: "≤ 8 — considerar via aérea definitiva.",
        tone: "danger",
      },
    ],
  },
  {
    id: "rass",
    title: "RASS — Escala de sedação",
    description: "Zero = alerta e calmo. Negativo = sedação; positivo = agitação.",
    items: [
      {
        key: "nivel",
        label: "Nível de sedação/agitação",
        options: [
          { label: "+4 Combativo — violento, risco para a equipe", points: 4 },
          { label: "+3 Muito agitado — puxa ou remove tubos/cateteres", points: 3 },
          { label: "+2 Agitado — movimentos despropositados, briga com o ventilador", points: 2 },
          { label: "+1 Inquieto — intranquilo, ansioso, sem movimentos vigorosos", points: 1 },
          { label: "0 Alerta e calmo", points: 0 },
          { label: "-1 Sonolento — desperta fácil, contato visual > 10 s", points: -1 },
          { label: "-2 Sedação leve — desperta à voz, contato visual < 10 s", points: -2 },
          {
            label: "-3 Sedação moderada — movimento/abertura ocular à voz, sem contato visual",
            points: -3,
          },
          { label: "-4 Sedação intensa — sem resposta à voz, responde ao toque", points: -4 },
          { label: "-5 Não desperta — sem resposta a estímulo verbal ou físico", points: -5 },
        ],
      },
    ],
    bands: [
      {
        min: 1,
        max: 4,
        label: "Agitação",
        detail: "Avaliar causa e segurança do paciente.",
        tone: "warn",
      },
      { min: 0, max: 0, label: "Alerta e calmo", tone: "ok" },
      { min: -2, max: -1, label: "Sedação leve", tone: "ok" },
      { min: -3, max: -3, label: "Sedação moderada", tone: "warn" },
      { min: -5, max: -4, label: "Sedação profunda", tone: "danger" },
    ],
  },
  {
    id: "humpty",
    title: "Humpty Dumpty — risco de quedas (até 13 anos)",
    items: [
      {
        key: "idade",
        label: "Idade",
        options: [
          { label: "Menos de 3 anos", points: 4 },
          { label: "Entre 3 e 6 anos", points: 3 },
          { label: "Entre 7 e 12 anos", points: 2 },
          { label: "13 anos", points: 1 },
        ],
      },
      {
        key: "sexo",
        label: "Sexo",
        options: [
          { label: "Masculino", points: 2 },
          { label: "Feminino", points: 1 },
        ],
      },
      {
        key: "diagnostico",
        label: "Diagnóstico",
        options: [
          { label: "Neurológico", points: 4 },
          {
            label:
              "Alteração na oxigenação (respiratório, desidratação, anorexia, anemia, síncope/tonturas)",
            points: 3,
          },
          { label: "Transtornos psíquicos", points: 2 },
          { label: "Outros diagnósticos", points: 1 },
        ],
      },
      {
        key: "ambientais",
        label: "Fatores ambientais",
        options: [
          { label: "História de queda anterior", points: 4 },
          {
            label:
              "Aparelho auxiliar de marcha, berço/cama com muitos equipamentos ou quarto com pouca iluminação",
            points: 3,
          },
          { label: "Criança acamada", points: 2 },
          { label: "Criança que deambula", points: 1 },
        ],
      },
      {
        key: "medicacao",
        label: "Medicação em uso",
        options: [
          {
            label:
              "2 ou mais: sedativos, hipnóticos, barbitúricos, antidepressivos, laxantes, diuréticos ou narcóticos",
            points: 3,
          },
          { label: "1 dos medicamentos acima", points: 2 },
          { label: "Outros medicamentos ou nenhum", points: 1 },
        ],
      },
      {
        key: "cognitivo",
        label: "Deficiências cognitivas",
        options: [
          { label: "Não consciente de suas limitações", points: 3 },
          { label: "Esquece suas limitações", points: 2 },
          { label: "Orientado de acordo com suas capacidades", points: 1 },
        ],
      },
      {
        key: "cirurgia",
        label: "Cirurgia / sedação / anestesia",
        options: [
          { label: "Há 24 horas", points: 3 },
          { label: "Há 48 horas", points: 2 },
          { label: "Há mais de 48 horas ou nenhum", points: 1 },
        ],
      },
    ],
    bands: [
      { min: 7, max: 11, label: "Baixo risco de queda", tone: "ok" },
      {
        min: 12,
        max: 22,
        label: "Alto risco de queda",
        detail: "Instituir precauções contra quedas.",
        tone: "danger",
      },
    ],
  },
  {
    id: "morse",
    title: "Morse — risco de quedas",
    items: [
      {
        key: "historico",
        label: "Histórico de queda",
        options: [
          { label: "Não", points: 0 },
          { label: "Sim", points: 25 },
        ],
      },
      {
        key: "diag_sec",
        label: "Diagnóstico secundário",
        options: [
          { label: "Não", points: 0 },
          { label: "Sim", points: 15 },
        ],
      },
      {
        key: "auxilio",
        label: "Auxílio na deambulação",
        options: [
          { label: "Nenhum / acamado / auxiliado por profissional de saúde", points: 0 },
          { label: "Muletas / bengala / andador", points: 15 },
          { label: "Mobiliário / parede", points: 30 },
        ],
      },
      {
        key: "terapia_ev",
        label: "Terapia endovenosa / dispositivo salinizado ou heparinizado",
        options: [
          { label: "Não", points: 0 },
          { label: "Sim", points: 20 },
        ],
      },
      {
        key: "marcha",
        label: "Marcha",
        options: [
          { label: "Normal / sem deambulação / acamado / cadeira de rodas", points: 0 },
          { label: "Fraca", points: 10 },
          { label: "Comprometida / cambaleante", points: 20 },
        ],
      },
      {
        key: "mental",
        label: "Estado mental",
        options: [
          { label: "Orientado / capaz quanto à sua limitação", points: 0 },
          { label: "Superestima capacidade / esquece limitações", points: 15 },
        ],
      },
    ],
    bands: [
      { min: 0, max: 24, label: "Risco baixo", tone: "ok" },
      { min: 25, max: 44, label: "Risco médio", tone: "warn" },
      { min: 45, max: 999, label: "Risco elevado", tone: "danger" },
    ],
  },
  {
    id: "braden",
    title: "Braden — risco de lesão por pressão",
    items: [
      {
        key: "percepcao",
        label: "Percepção sensorial",
        options: [
          { label: "Completamente limitada", points: 1 },
          { label: "Muito limitada", points: 2 },
          { label: "Ligeiramente limitada", points: 3 },
          { label: "Sem limitações", points: 4 },
        ],
      },
      {
        key: "umidade",
        label: "Exposição à umidade",
        options: [
          { label: "Constantemente úmida", points: 1 },
          { label: "Úmida com frequência", points: 2 },
          { label: "Ocasionalmente úmida", points: 3 },
          { label: "Raramente úmida", points: 4 },
        ],
      },
      {
        key: "atividade",
        label: "Atividade",
        options: [
          { label: "Acamado", points: 1 },
          { label: "Na cadeira", points: 2 },
          { label: "Anda ocasionalmente", points: 3 },
          { label: "Anda com frequência", points: 4 },
        ],
      },
      {
        key: "mobilidade",
        label: "Mobilidade",
        options: [
          { label: "Completamente imóvel", points: 1 },
          { label: "Muito limitada", points: 2 },
          { label: "Ligeiramente limitada", points: 3 },
          { label: "Sem limitações", points: 4 },
        ],
      },
      {
        key: "nutricao",
        label: "Nutrição",
        options: [
          { label: "Muito pobre", points: 1 },
          { label: "Provavelmente adequada", points: 2 },
          { label: "Adequada", points: 3 },
          { label: "Excelente", points: 4 },
        ],
      },
      {
        key: "friccao",
        label: "Fricção e cisalhamento",
        options: [
          { label: "Risco alto", points: 1 },
          { label: "Risco potencial", points: 2 },
          { label: "Aparentemente sem risco", points: 3 },
          { label: "Sem risco", points: 4 },
        ],
      },
    ],
    bands: [
      { min: 0, max: 12, label: "Risco alto", tone: "danger" },
      { min: 13, max: 15, label: "Risco médio", tone: "warn" },
      { min: 16, max: 18, label: "Risco baixo", tone: "ok" },
      { min: 19, max: 24, label: "Sem risco", tone: "ok" },
    ],
  },
  {
    id: "fugulin",
    title: "Fugulin — grau de dependência",
    items: [
      {
        key: "mental",
        label: "Estado mental",
        options: [
          { label: "Inconsciente", points: 4 },
          { label: "Períodos de inconsciência", points: 3 },
          { label: "Períodos de desorientação no tempo e no espaço", points: 2 },
          { label: "Orientação no tempo e no espaço", points: 1 },
        ],
      },
      {
        key: "oxigenacao",
        label: "Oxigenação",
        options: [
          { label: "Ventilação mecânica", points: 4 },
          { label: "Uso contínuo de máscara ou cateter de oxigênio", points: 3 },
          { label: "Uso intermitente de máscara ou cateter de oxigênio", points: 2 },
          { label: "Não depende de oxigênio", points: 1 },
        ],
      },
      {
        key: "ssvv",
        label: "Sinais vitais",
        options: [
          { label: "Controle em intervalos ≤ 2 horas", points: 4 },
          { label: "Controle em intervalos de 4 horas", points: 3 },
          { label: "Controle em intervalos de 6 horas", points: 2 },
          { label: "Controle de rotina (8 horas)", points: 1 },
        ],
      },
      {
        key: "motilidade",
        label: "Motilidade",
        options: [
          {
            label: "Incapaz de movimentar segmentos; mudança de decúbito realizada pela enfermagem",
            points: 4,
          },
          {
            label: "Dificuldade para movimentar segmentos; mudança de decúbito auxiliada",
            points: 3,
          },
          { label: "Limitação de movimentos", points: 2 },
          { label: "Movimenta todos os segmentos corporais", points: 1 },
        ],
      },
      {
        key: "deambulacao",
        label: "Deambulação",
        options: [
          { label: "Restrito ao leito", points: 4 },
          { label: "Locomoção através de cadeira de rodas", points: 3 },
          { label: "Necessita de auxílio para deambular", points: 2 },
          { label: "Ambulante", points: 1 },
        ],
      },
      {
        key: "alimentacao",
        label: "Alimentação",
        options: [
          { label: "Através de cateter central", points: 4 },
          { label: "Através de sonda nasogástrica", points: 3 },
          { label: "Por boca com auxílio", points: 2 },
          { label: "Autossuficiente", points: 1 },
        ],
      },
      {
        key: "cuidado",
        label: "Cuidado corporal",
        options: [
          { label: "Banho no leito, higiene oral realizada pela enfermagem", points: 4 },
          { label: "Banho de chuveiro, higiene oral realizada pela enfermagem", points: 3 },
          { label: "Auxílio no banho de chuveiro e/ou na higiene oral", points: 2 },
          { label: "Autossuficiente", points: 1 },
        ],
      },
      {
        key: "eliminacao",
        label: "Eliminação",
        options: [
          { label: "Evacuação no leito e sonda vesical para controle de diurese", points: 4 },
          { label: "Uso de comadre ou eliminações no leito", points: 3 },
          { label: "Uso de vaso sanitário com auxílio", points: 2 },
          { label: "Autossuficiente", points: 1 },
        ],
      },
      {
        key: "terapeutica",
        label: "Terapêutica",
        options: [
          { label: "Drogas vasoativas para manutenção da pressão arterial", points: 4 },
          { label: "Endovenosa contínua ou por sonda nasogástrica", points: 3 },
          { label: "Endovenosa intermitente", points: 2 },
          { label: "Intramuscular ou via oral", points: 1 },
        ],
      },
    ],
    bands: [
      { min: 0, max: 17, label: "Cuidados mínimos", tone: "ok" },
      { min: 18, max: 22, label: "Cuidados intermediários", tone: "warn" },
      { min: 23, max: 27, label: "Alta dependência", tone: "warn" },
      { min: 28, max: 36, label: "Cuidados intensivos", tone: "danger" },
    ],
  },
  {
    id: "eva",
    title: "EVA — Escala visual analógica de dor",
    items: [
      {
        key: "dor",
        label: "Intensidade da dor",
        options: [
          { label: "0 — Sem dor 😊", points: 0 },
          { label: "1 — Leve 😐", points: 1 },
          { label: "2 — Leve 😐", points: 2 },
          { label: "3 — Leve 😐", points: 3 },
          { label: "4 — Moderada 😠", points: 4 },
          { label: "5 — Moderada 😮", points: 5 },
          { label: "6 — Moderada 😟", points: 6 },
          { label: "7 — Moderada 😨", points: 7 },
          { label: "8 — Intensa 😡", points: 8 },
          { label: "9 — Intensa 😠", points: 9 },
          { label: "10 — Intensa 😵", points: 10 },
        ],
      },
    ],
    bands: [
      { min: 0, max: 0, label: "Sem dor", tone: "ok" },
      { min: 1, max: 3, label: "Dor leve", tone: "ok" },
      { min: 4, max: 7, label: "Dor moderada", tone: "warn" },
      { min: 8, max: 10, label: "Dor intensa", tone: "danger" },
    ],
  },
];

export function getScale(id: string): ScaleDef | undefined {
  return SCALES.find((s) => s.id === id);
}
