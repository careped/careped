# Implantação

Como colocar o CarePed no ar do zero, e como operar o que já está rodando.

## Resumo

| Peça | Serviço | Plano |
| --- | --- | --- |
| Aplicação | Vercel | gratuito |
| Banco de dados | Neon (Postgres) | gratuito |
| Autenticação | Clerk | gratuito |
| Código | GitHub | privado |

Cada envio para o ramo `main` dispara automaticamente uma nova implantação na
Vercel.

## 1. Banco de dados (Neon)

Crie um projeto em [neon.tech](https://neon.tech) e pegue as duas strings de
conexão, na aba *Connection Details*:

- a **pooled**, com `-pooler` no host, que é a usada pela aplicação;
- a **direta**, sem `-pooler`, usada só para aplicar o esquema.

Pela linha de comando é mais rápido, e já escreve no `.env`:

```bash
npm i -g neon@latest
```

```bash
neon login
```

```bash
neon deploy
```

Depois, crie as tabelas:

```bash
bun run db:push
```

Isso executa [`db/schema.sql`](../db/schema.sql) pela conexão direta. O script
usa `CREATE TABLE IF NOT EXISTS`, então pode ser rodado de novo sem risco.

São duas tabelas apenas:

- `patients`: uma ficha por paciente, respostas em JSONB;
- `user_defaults`: as respostas padrão de cada enfermeiro.

## 2. Autenticação (Clerk)

Crie uma aplicação em [clerk.com](https://clerk.com) e pegue as duas chaves em
*API Keys*.

Em *User & Authentication*, habilite os métodos de entrada desejados. Hoje o
app usa e-mail e Google.

> **Instância de desenvolvimento contra produção.** Uma instância de produção
> do Clerk exige **domínio próprio**, com registros CNAME apontando para o
> Clerk. Isso não é possível em um subdomínio `*.vercel.app`, porque você não
> controla o DNS dele. Enquanto a URL for da Vercel, use as chaves de teste
> (`pk_test` / `sk_test`): elas funcionam normalmente, apenas exibem um aviso
> de modo de desenvolvimento e têm limite de usuários.

As duas chaves precisam ser **da mesma instância**. Misturar `pk_test` com
`sk_live` faz toda requisição falhar.

## 3. Variáveis de ambiente

As mesmas cinco valem para o ambiente local (arquivo `.env`) e para a Vercel.

| Variável | Onde pegar | Quando é lida |
| --- | --- | --- |
| `DATABASE_URL` | Neon, string com `-pooler` | em execução |
| `CLERK_SECRET_KEY` | Clerk, API Keys | em execução |
| `VITE_CLERK_PUBLISHABLE_KEY` | Clerk, API Keys | **na compilação** |
| `VITE_CLERK_SIGN_IN_URL` | fixo: `/entrar` | na compilação |
| `VITE_CLERK_SIGN_UP_URL` | fixo: `/cadastrar` | na compilação |

Duas observações que evitam dor de cabeça:

1. As variáveis `VITE_*` entram no código durante a compilação. **Mudou o
   valor? Precisa de um novo deploy**, não basta salvar na Vercel.
2. O comando `neon deploy` grava a chave pública do Clerk com o nome
   `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, que é a convenção do Next.js. O
   `vite.config.ts` aceita os dois nomes, então **não precisa renomear**.

Variáveis que a Neon também grava (`DATABASE_URL_UNPOOLED`, `NEON_BRANCH`,
`NEON_BRANCH_ID`, `NEON_FUNCTION_HOST_SUFFIX`) servem apenas ao uso local e não
precisam existir na Vercel.

## 4. Vercel

Importe o repositório em [vercel.com](https://vercel.com).

O arquivo [`vercel.json`](../vercel.json) já fixa o preset, a instalação e a
compilação, então **o que estiver marcado no painel não importa**:

```json
{
  "framework": null,
  "installCommand": "bun install",
  "buildCommand": "bun run build"
}
```

Cadastre as cinco variáveis em *Settings, Environment Variables*, marcando
Production e Preview. Depois, dispare um *Redeploy*.

A compilação gera `.vercel/output`, no formato Build Output API v3, que a
Vercel reconhece sozinha. Não configure "Output Directory".

## 5. Verificação

Depois do deploy, confira nesta ordem:

1. A página `/entrar` carrega e mostra o formulário do Clerk.
2. Entrar com uma conta leva para `/pacientes`.
3. Criar um paciente e preencher um campo: o indicador "Salvando" deve virar
   "Salvo".
4. No celular, o navegador deve oferecer "Instalar aplicativo" ou "Adicionar à
   tela de início".

## Problemas comuns

### Erro 500 em todas as páginas

Resposta parecida com:

```json
{"status":500,"unhandled":true,"message":"HTTPError"}
```

Quase sempre é variável de ambiente faltando. O log de runtime da Vercel
(aba *Logs* do deployment) diz qual:

| Mensagem no log | Causa |
| --- | --- |
| `Clerk: no secret key provided` | falta `CLERK_SECRET_KEY` |
| `DATABASE_URL não configurada` | falta `DATABASE_URL` |

Lembre que variável nova **não entra em deployment já construído**: salve e
faça *Redeploy*.

### A tela de login some ou pede login em loop

Verifique se `VITE_CLERK_PUBLISHABLE_KEY` e `CLERK_SECRET_KEY` são da mesma
instância do Clerk, e se o domínio está autorizado no painel do Clerk.

### O app não oferece instalação no celular

Requer HTTPS (a Vercel já fornece), manifesto acessível em
`/manifest.webmanifest` e service worker registrado. O registro só acontece em
produção, nunca em `bun run dev`.

### Mudanças no service worker não aparecem

Altere a constante `VERSAO` em `public/sw.js`. Sem isso o navegador continua
servindo o cache antigo.

## Ambiente local

```bash
bun install
```

```bash
cp .env.example .env
```

```bash
bun run dev
```

Abre em `http://localhost:8080`.

Para testar o comportamento de produção, incluindo o service worker, que não
funciona em modo de desenvolvimento:

```bash
bun run preview
```

Esse comando compila com o preset `node-server` e sobe em
`http://localhost:3000`.
