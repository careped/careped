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

| Variável | Onde pegar |
| --- | --- |
| `DATABASE_URL` | Neon → Connection string (use o host com `-pooler`, `sslmode=require`) |
| `VITE_CLERK_PUBLISHABLE_KEY` | Clerk → API Keys |
| `CLERK_SECRET_KEY` | Clerk → API Keys (**nunca** commitar) |
| `VITE_CLERK_SIGN_IN_URL` | `/entrar` |
| `VITE_CLERK_SIGN_UP_URL` | `/cadastrar` |

### Banco

Rode uma vez o conteúdo de [`db/schema.sql`](db/schema.sql) no SQL Editor da Neon.
São duas tabelas: `patients` (uma ficha por paciente, respostas em `JSONB`) e
`user_defaults` (as respostas padrão de cada enfermeiro).

## Deploy na Vercel

1. Importe o repositório na Vercel. Framework preset: **Other** — o build já escreve
   em `.vercel/output` (Build Output API v3), então não configure "Output Directory".
2. Build command: `bun run build`. Install command: `bun install`.
3. Cadastre as cinco variáveis acima em *Settings → Environment Variables*
   (as `VITE_*` também precisam existir em build time).
4. No Clerk, adicione o domínio de produção em *Domains* e troque as chaves de
   `pk_test`/`sk_test` para as de produção.

## Scripts

```bash
bun run dev        # servidor de desenvolvimento
bun run build      # build de produção (.vercel/output)
bun run typecheck  # tsc --noEmit
bun run lint       # eslint
bun run format     # prettier --write .
```

## PWA

O app é instalável (Android/iOS/desktop) e abre em tela cheia. O service worker
guarda os assets com hash e a última versão visitada de cada página; sem conexão,
mostra `public/offline.html`.

> **Limite conhecido:** edição de ficha offline ainda não é suportada — o salvamento
> automático precisa de rede. Fila offline com sincronização é o próximo passo natural.

Os ícones são gerados por script, sem dependência de imagem binária externa.
