# CarePed

Instrumento digital de **coleta de dados de enfermagem em pediatria**. O formulário
cobre todas as perguntas da ficha impressa, salva as respostas por paciente e permite
configurar **respostas padrão** — em cada nova ficha, um toque em "Aplicar padrões"
preenche de uma vez todos os campos ainda vazios.

Trabalho de Conclusão de Curso — Ciência da Computação, UFCG.

## Stack

| Camada | Escolha |
| --- | --- |
| App | TanStack Start (React 19 + TanStack Router) sobre Vite |
| UI | Tailwind CSS v4 + shadcn/ui (Radix) |
| Autenticação | Clerk (`@clerk/tanstack-react-start`), interface em pt-BR |
| Banco | Postgres na Neon, acessado pelo driver HTTP `@neondatabase/serverless` |
| Escalas e plano | Escalas clínicas pontuadas, diagnósticos NANDA-I e evolução gerada da ficha |
| Deploy | Vercel (plano free), via preset `vercel` do Nitro |
| PWA | `manifest.webmanifest` + service worker próprio (`public/sw.js`) |

Todo o acesso ao banco acontece em **server functions** (`src/lib/api.ts`), que exigem
sessão do Clerk e filtram por `user_id` em cada query. O navegador nunca fala com o
Postgres.

## Rodando localmente

```bash
bun install
cp .env.example .env   # preencha as credenciais
bun run dev            # http://localhost:8080
```

### Variáveis de ambiente

O jeito rápido é usar a CLI da Neon, que escreve `DATABASE_URL`,
`DATABASE_URL_UNPOOLED` e as chaves guardadas no projeto direto no `.env`:

```sh
neon login
neon deploy
```

| Variável | Onde pegar |
| --- | --- |
| `DATABASE_URL` | Neon, string com `-pooler` (é a que a aplicação usa) |
| `DATABASE_URL_UNPOOLED` | Neon, conexão direta, usada só para aplicar o esquema |
| `VITE_CLERK_PUBLISHABLE_KEY` | Clerk, API Keys (o `neon deploy` pode escrever como `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, e os dois nomes funcionam) |
| `CLERK_SECRET_KEY` | Clerk, API Keys (nunca commitar) |
| `VITE_CLERK_SIGN_IN_URL` | `/entrar` |
| `VITE_CLERK_SIGN_UP_URL` | `/cadastrar` |

### Banco

```sh
bun run db:push
```

Aplica [`db/schema.sql`](db/schema.sql) pela conexão direta. São duas tabelas:
`patients` (uma ficha por paciente, respostas em `JSONB`) e `user_defaults`
(as respostas padrão de cada enfermeiro).

## Deploy na Vercel

1. Importe o repositório na Vercel. O [`vercel.json`](vercel.json) já fixa o preset
   (nenhum framework), o install e o build, então o que estiver marcado no painel
   não importa. O build escreve em `.vercel/output` (Build Output API v3).
2. Cadastre as variáveis acima em *Settings, Environment Variables*. As `VITE_*`
   (ou `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`) precisam existir também em build time.
3. No Clerk, adicione o domínio de produção em *Domains* e troque as chaves de
   `pk_test`/`sk_test` para as de produção.

## Scripts

```bash
bun run dev        # servidor de desenvolvimento
bun run build      # build de produção (.vercel/output)
bun run preview    # build e execução local em modo produção
bun run db:push    # aplica db/schema.sql na Neon
bun run typecheck  # tsc --noEmit
bun run lint       # eslint
bun test           # testes das funções puras (IMC, padrões, evolução)
bun run format     # prettier --write .
```

## PWA

O app é instalável (Android/iOS/desktop) e abre em tela cheia. O service worker
guarda os assets com hash e a última versão visitada de cada página; sem conexão,
mostra `public/offline.html`.

> **Limite conhecido:** edição de ficha offline ainda não é suportada — o salvamento
> automático precisa de rede. Fila offline com sincronização é o próximo passo natural.

Os ícones saem da marca do logo por `node scripts/gen-icons.mjs`, sem dependência
de biblioteca de imagem.
