# Arquitetura

Documento de referência para quem for manter ou modificar o CarePed.
Explica **como o sistema é organizado e por quê**, não apenas o que ele faz.

## Visão geral

```
Navegador (PWA instalável)
   |
   |  HTTPS
   v
Função serverless na Vercel
   |-- renderização das páginas
   |-- server functions (RPC)
   |         |
   |         |-- Clerk: valida a sessão
   |         |-- Postgres (Neon): lê e grava, via driver HTTP
```

A regra que organiza tudo: **o navegador nunca fala com o banco de dados.**
Toda leitura e escrita passa por uma *server function*, que exige sessão válida
e filtra os registros pelo identificador do usuário dentro da própria consulta
SQL.

Isso significa que o isolamento entre enfermeiros não depende da interface. Uma
falha na tela, ou uma requisição forjada direto contra a API, não alcança a
ficha de outro usuário, porque a condição de propriedade está no mesmo comando
que lê o dado.

## Camadas

### 1. Modelo do instrumento (`src/lib/form-schema.ts`)

É o arquivo mais importante do projeto. O instrumento de coleta inteiro é
descrito como **dado**, não como código de interface:

```ts
export const FORM_SECTIONS: FormSection[] = [
  {
    id: "sono",
    title: "Necessidade de sono e repouso",
    fields: [
      { key: "horas_sono", label: "Horas de sono", type: "text", width: "third" },
      { key: "sono_estado", label: "Estado", type: "chips", options: [...] },
    ],
  },
  // ...
];
```

Três partes distintas do sistema leem essa mesma estrutura:

| Quem lê | Para quê |
| --- | --- |
| `src/components/patient-form.tsx` | desenhar o formulário na tela |
| `src/routes/_authenticated/padroes.tsx` | montar a tela de respostas padrão |
| `src/lib/evolution.ts` | gerar o texto da evolução |

**Consequência prática:** para acrescentar uma pergunta nova ao instrumento,
altere apenas esse arquivo. As três funcionalidades passam a reconhecê-la
sozinhas. Não existe outro lugar a atualizar.

#### Tipos de campo

| Tipo | Como aparece | Valor armazenado |
| --- | --- | --- |
| `text`, `number`, `date` | campo de uma linha | `string` |
| `textarea` | campo de várias linhas | `string` |
| `radio` | botões de escolha única | `string` |
| `chips` | botões de seleção múltipla | `string[]` |
| `scales` | conjunto de escalas pontuadas | `Record<string, ScaleValue>` |
| `careplan` | diagnósticos e intervenções | `CarePlanSet[]` |

#### Marcações especiais

Dois atributos opcionais mudam o comportamento de um campo ou seção:

- **`personal: true`** marca dado do paciente. Esses campos e seções ficam fora
  das respostas padrão, porque variam a cada ficha. São pessoais a seção de
  identificação, histórico, internamento e sinais vitais, mais a data da
  assinatura. Sem isso, um enfermeiro poderia salvar "peso = 70 kg" como padrão
  e produzir registro clínico incorreto.
- **`computed: "imc"`** marca valor derivado. O campo é exibido em modo leitura
  e **nunca é salvo**: o cálculo acontece a cada exibição. Gravar o IMC abriria
  a possibilidade de ele ficar com valor antigo depois de uma nova aferição de
  peso, uma inconsistência silenciosa no prontuário.

As listas `DEFAULTABLE_SECTIONS` e `DEFAULTABLE_KEYS`, no fim do arquivo,
derivam dessas marcações e são a fonte única de "o que pode virar padrão".

### 2. Acesso a dados (`src/lib/api.ts` e `src/lib/db.server.ts`)

Todas as operações de banco vivem em `src/lib/api.ts` como *server functions*
do TanStack Start. O padrão é sempre o mesmo:

```ts
export const listPatients = createServerFn({ method: "GET" }).handler(async () => {
  const userId = await requireUser();          // 1. exige sessão
  const rows = await sql`
    SELECT ... FROM patients
     WHERE user_id = ${userId}                 // 2. filtra pelo dono
  `;
  return rows;
});
```

`requireUser()` obtém o identificador do usuário a partir da sessão do Clerk e
interrompe a execução se não houver sessão válida.

**Ao acrescentar uma operação nova, repita esses dois passos.** Esquecer o
`WHERE user_id` expõe dado de um paciente a outro enfermeiro.

`src/lib/db.server.ts` cria a conexão. O sufixo `.server.ts` sinaliza que o
módulo nunca deve ser importado por código de cliente.

#### Por que o driver HTTP da Neon

A Vercel executa a aplicação em funções *serverless*: cada requisição pode ser
atendida por uma instância diferente e de vida curta. Manter um *pool* de
conexões TCP nesse modelo é desnecessário e arrisca esgotar o limite de
conexões do banco. O driver HTTP não mantém conexão aberta.

Se um dia for preciso executar várias consultas dentro de uma transação, troque
`neon()` por `Pool` do mesmo pacote. Até lá, não vale a complexidade.

### 3. Formato dos dados no banco

As respostas de cada paciente são gravadas como **um único documento JSONB**,
na coluna `patients.data`, e não em colunas separadas por pergunta.

Essa escolha troca a possibilidade de consultar campos clínicos individuais em
SQL pela liberdade de evoluir o instrumento sem migração de esquema. Enquanto o
instrumento ainda estava sendo refinado junto à equipe de enfermagem, essa
liberdade valia mais.

Os poucos campos usados em listagem e busca (nome, leito, prontuário, data de
nascimento, sexo) são **derivados** do documento pela função `summarize()` em
`src/lib/form-data.ts` e gravados também em colunas próprias a cada escrita.
São cópias para consulta, e o documento JSONB continua sendo a fonte da verdade.

### 4. Geração da evolução (`src/lib/evolution.ts`)

Monta o texto da evolução de enfermagem a partir da ficha preenchida. O formato
foi definido pela equipe de enfermagem e **a ordem importa**:

1. um parágrafo de abertura com identificação, histórico e motivo do
   internamento;
2. uma linha por necessidade humana básica, na ordem do instrumento;
3. sinais vitais e antropometria sempre por último;
4. escalas e plano de cuidado em blocos separados, depois da narrativa.

A ordem está na constante `ORDEM_NECESSIDADES`. Seções sem nenhum item marcado
são omitidas.

Como cada tipo de campo vira texto:

| Tipo | Saída | Exemplo |
| --- | --- | --- |
| `chips` | só as opções marcadas | `Sonolenta, Dificuldade para acordar` |
| `radio` | rótulo + opção | `Imunização completa` |
| texto, número, data | rótulo + valor + unidade | `FR (respiração) 17 rpm` |

### 5. Interface

- `src/routes/` segue roteamento por arquivos do TanStack Router. O prefixo
  `_authenticated` é uma rota de layout que exige sessão.
- `src/components/ui/` são componentes do shadcn/ui. **Não edite à mão**: são
  gerados e podem ser substituídos.
- `src/components/` guarda os componentes do próprio projeto.
- `src/hooks/use-autosave.ts` implementa o salvamento automático com atraso de
  700 ms. Ele ignora o primeiro valor de cada ciclo, que é o recém-carregado do
  servidor, para não gravar de volta o que acabou de chegar.

> **Cuidado ao mexer no autosave.** A tela de ficha só liga o salvamento quando
> `idCarregado === id`, ou seja, quando os dados na tela comprovadamente
> pertencem ao paciente da URL. Sem essa guarda, uma falha ao carregar a ficha
> de um paciente faria o autosave gravar os dados do paciente anterior por cima
> do novo.

## PWA

- `public/manifest.webmanifest`: nome, ícones, cor de tema, modo tela cheia.
- `public/sw.js`: service worker escrito à mão, sem Workbox.
- `public/offline.html`: página exibida quando não há conexão nem cache.
- `src/routes/__root.tsx`: registra o service worker, só em produção.

A estratégia de cache é deliberadamente conservadora:

| O que | Estratégia |
| --- | --- |
| `/assets/`, `/icons/`, manifesto | cache primeiro (nomes versionados por hash) |
| navegação entre páginas | rede primeiro, cache como reserva |
| chamadas de dados (`/_serverFn`) | **nunca passa pelo cache** |

A última linha é a importante: em um sistema de registro clínico, mostrar uma
ficha desatualizada vinda do cache é pior do que mostrar um aviso de falta de
conexão.

Ao mudar o service worker, **altere também a constante `VERSAO`**, senão os
navegadores continuam usando o cache antigo.

## Testes

Não há cobertura ampla de interface, por decisão. Os testes se concentram na
lógica de maior risco clínico:

| Arquivo | O que garante |
| --- | --- |
| `src/lib/form-data.test.ts` | cálculo do IMC e filtro das respostas padrão |
| `src/lib/evolution.test.ts` | ordem das seções e sinais vitais por último |

```sh
bun test
```

Mexeu em IMC, respostas padrão ou evolução? Rode os testes antes de enviar.

## Decisões registradas

Resumo do que foi decidido e por quê, para não ser desfeito sem querer:

| Decisão | Motivo |
| --- | --- |
| Instrumento como dado, não como código | uma fonte só alimenta tela, padrões e evolução |
| Respostas em JSONB | evoluir o instrumento sem migração de esquema |
| Acesso a dados só no servidor | isolamento não depende da interface |
| IMC calculado, nunca gravado | evita valor desatualizado após nova aferição |
| Dado de paciente fora dos padrões | evita registro clínico incorreto |
| Service worker sem cache de dados clínicos | ficha desatualizada é pior que ficar offline |
| Driver HTTP no banco | adequado a serverless, sem pool para gerenciar |

Comentários marcados com `ponytail:` no código indicam simplificações
deliberadas, com o caminho de evolução quando houver necessidade.
