# Manutenção

Guia prático para quem pegar o projeto depois. Responde "como eu faço X" para
as mudanças mais prováveis.

Antes de começar, vale ler [arquitetura.md](arquitetura.md), principalmente a
parte sobre o modelo do instrumento.

## Preparar o ambiente

Requisitos: [Bun](https://bun.sh) e Node.js.

```bash
bun install
```

```bash
cp .env.example .env
```

Preencha o `.env` conforme [implantacao.md](implantacao.md) e rode:

```bash
bun run dev
```

## Comandos

| Comando | O que faz |
| --- | --- |
| `bun run dev` | servidor de desenvolvimento em `localhost:8080` |
| `bun run build` | compila para produção, em `.vercel/output` |
| `bun run preview` | compila e executa localmente em modo produção |
| `bun test` | testes das funções puras |
| `bun run typecheck` | verificação de tipos |
| `bun run lint` | análise estática e formatação |
| `bun run format` | formata o código |
| `bun run db:push` | aplica `db/schema.sql` no banco |

**Antes de enviar qualquer mudança**, rode os quatro de verificação:

```bash
bun run typecheck && bun run lint && bun test && bun run build
```

## Onde fica cada coisa

```
src/
  lib/
    form-schema.ts    o instrumento inteiro (comece por aqui)
    api.ts            todo o acesso ao banco
    db.server.ts      conexão com o Postgres
    evolution.ts      gerador do texto da evolução
    form-data.ts      IMC e filtro das respostas padrão
    scales.ts         as oito escalas clínicas
    careplan.ts       diagnósticos NANDA-I e intervenções
    bsa.ts            superfície corporal
  components/
    patient-form.tsx  desenha o formulário a partir do schema
    ui/               shadcn/ui, não editar à mão
  routes/             uma página por arquivo
  hooks/
    use-autosave.ts   salvamento automático
db/schema.sql         estrutura do banco
public/               manifesto, service worker, ícones
scripts/              utilitários (esquema, geração de ícones)
docs/                 esta documentação
```

## Tarefas comuns

### Acrescentar uma pergunta ao instrumento

Edite **apenas** `src/lib/form-schema.ts`. Encontre a seção e acrescente o
campo:

```ts
{ key: "nova_pergunta", label: "Texto da pergunta", type: "text", width: "half" },
```

A chave (`key`) é o que fica gravado no banco. Escolha um nome e **não mude
depois**, porque fichas já salvas usam a chave antiga.

O campo aparece sozinho no formulário, na tela de respostas padrão e na
evolução. Nada mais precisa ser alterado.

Se a pergunta for dado do paciente (muda a cada ficha), marque:

```ts
{ key: "nova_pergunta", label: "...", type: "text", personal: true },
```

### Acrescentar uma seção

Mesma ideia, acrescentando um objeto a `FORM_SECTIONS`:

```ts
{
  id: "minha_secao",
  title: "Minha seção",
  fields: [ /* ... */ ],
},
```

**Se a seção deve entrar na evolução**, acrescente o `id` dela também em
`ORDEM_NECESSIDADES`, em `src/lib/evolution.ts`, na posição correta. Sem isso a
seção aparece no formulário mas não no texto gerado.

### Mudar a ordem da evolução

Reordene `ORDEM_NECESSIDADES` em `src/lib/evolution.ts`. O rótulo usado no
texto é o segundo item de cada par, e pode diferir do título da seção.

Rode `bun test` depois: há teste que verifica a ordem e a posição dos sinais
vitais.

### Acrescentar uma escala clínica

Em `src/lib/scales.ts`, acrescente um objeto a `SCALES` com os itens, as
pontuações e as faixas de corte. A escala passa a aparecer na tela de escalas e
no bloco de escalas da evolução, sem outras alterações.

### Acrescentar uma operação no banco

Em `src/lib/api.ts`, seguindo o padrão existente:

```ts
export const minhaOperacao = createServerFn({ method: "POST" })
  .validator(z.object({ /* ... */ }))
  .handler(async ({ data }) => {
    const userId = await requireUser();            // nunca omitir
    await sql`... WHERE user_id = ${userId}`;      // nunca omitir
  });
```

Os dois passos marcados são o que garante o isolamento entre enfermeiros.

### Mudar o esquema do banco

Edite `db/schema.sql` e rode `bun run db:push`.

Atenção: o script só cria o que não existe. Para **alterar** uma tabela que já
tem dados, escreva o `ALTER TABLE` correspondente e rode manualmente no editor
SQL da Neon.

Na prática, mudanças no instrumento quase nunca exigem mexer no banco, porque
as respostas ficam em JSONB.

### Atualizar o guia de uso

O guia em PDF é gerado de `docs/guia-de-uso.html`. Edite o HTML e rode:

```bash
node scripts/html-para-pdf.mjs docs/guia-de-uso.html docs/guia-de-uso.pdf
```

O script precisa do Chrome instalado e sobe o navegador pelo protocolo de
depuração. Não use `--print-to-pdf` direto pela linha de comando: ele trunca o
documento. As capturas de tela ficam em `docs/imagens/`.

### Trocar os ícones ou a identidade visual

Os ícones do PWA são gerados a partir do logo:

```bash
node scripts/gen-icons.mjs
```

O script recorta a marca de `src/assets/careped-logo.png`. Se o logo mudar,
ajuste a constante `MARCA` dentro dele.

As cores ficam em `src/styles.css`, como variáveis CSS em `:root`. Mudou a cor
principal? Atualize também `theme-color` em `src/routes/__root.tsx` e em
`public/manifest.webmanifest`.

### Mexer no service worker

Depois de qualquer alteração em `public/sw.js`, **mude a constante `VERSAO`**.
Sem isso os navegadores continuam com o cache antigo.

Nunca acrescente chamadas de dados clínicos ao cache. A exclusão de
`/_serverFn` é intencional: ficha desatualizada é pior que ficar offline.

## O que evitar

| Não faça | Por quê |
| --- | --- |
| Consultar o banco a partir do navegador | quebra o isolamento entre usuários |
| Gravar valores calculados, como o IMC | ficam desatualizados em silêncio |
| Permitir dado de paciente nas respostas padrão | produz registro clínico errado |
| Editar `src/components/ui/` à mão | são gerados e podem ser sobrescritos |
| Renomear chaves de campo já em uso | fichas antigas perdem o conteúdo |
| Pôr dados clínicos no cache do service worker | risco de mostrar ficha vencida |

## Dívidas conhecidas

Comentários marcados com `ponytail:` no código registram simplificações
deliberadas e o caminho de evolução. Para listá-las:

```bash
grep -rn "ponytail:" src/ scripts/ public/
```

O item mais relevante hoje é a **ausência de edição sem conexão**: o app é
instalável e guarda os recursos estáticos, mas o salvamento automático depende
de rede. Implementar fila local com sincronização é o próximo passo natural.
