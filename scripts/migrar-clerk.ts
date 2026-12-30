/**
 * Remapeia as fichas do Clerk de desenvolvimento para o de producao.
 *
 * O banco guarda o id do Clerk em patients.user_id e user_defaults.user_id. Uma
 * instancia nova gera ids novos, entao sem remapeamento as fichas ficam orfas e
 * nao ha como descobrir de quem eram: o unico vinculo e o e-mail.
 *
 * Uso:
 *   export DATABASE_URL=...              # o mesmo banco de producao
 *   export CLERK_SECRET_KEY=sk_live_...  # da instancia de PRODUCAO
 *   npx tsx scripts/migrar-clerk.ts usuarios-antigos.json            # simulacao
 *   npx tsx scripts/migrar-clerk.ts usuarios-antigos.json --aplicar  # grava
 *   npx tsx scripts/migrar-clerk.ts usuarios-antigos.json --aplicar --convites
 *
 * --convites gera um link de entrada de uso unico por pessoa, para voce mandar
 * no seu proprio texto. O plano gratuito nao deixa traduzir os e-mails do Clerk
 * em producao, entao o convite por link evita mandar ingles para a equipe.
 *
 * usuarios-antigos.json e o export da instancia antiga:
 *   [{ "id": "user_2abc...", "email": "fulana@exemplo.br" }, ...]
 */
import { readFileSync } from "node:fs";

import { neon } from "@neondatabase/serverless";

const API = "https://api.clerk.com/v1";
const { DATABASE_URL, CLERK_SECRET_KEY } = process.env;
const [arquivo, ...flags] = process.argv.slice(2);
const aplicar = flags.includes("--aplicar");
const convites = flags.includes("--convites");
const APP = process.env.APP_URL ?? "https://careped.vercel.app";

if (!DATABASE_URL || !CLERK_SECRET_KEY || !arquivo) {
  console.error("Faltam DATABASE_URL, CLERK_SECRET_KEY ou o arquivo de usuarios.");
  process.exit(2);
}
if (!CLERK_SECRET_KEY.startsWith("sk_live_")) {
  console.error("CLERK_SECRET_KEY nao e de producao (esperado sk_live_).");
  process.exit(2);
}

const sql = neon(DATABASE_URL);

async function clerk(caminho: string, init?: RequestInit) {
  const r = await fetch(`${API}${caminho}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${CLERK_SECRET_KEY}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  if (!r.ok) throw new Error(`${init?.method ?? "GET"} ${caminho}: ${r.status} ${await r.text()}`);
  return r.json();
}

/** Idempotente: reaproveita o usuario se ele ja existir na producao. */
async function idDeProducao(email: string): Promise<[string, "existente" | "criado"]> {
  const achados = await clerk(`/users?email_address=${encodeURIComponent(email)}`);
  if (Array.isArray(achados) && achados.length > 0) return [achados[0].id, "existente"];
  if (!aplicar) return ["(seria criado)", "criado"];
  const novo = await clerk("/users", {
    method: "POST",
    body: JSON.stringify({ email_address: [email], skip_password_requirement: true }),
  });
  return [novo.id, "criado"];
}

async function main() {
  /** Link de uso unico, para voce mandar com o seu texto em vez do e-mail do Clerk. */
  async function linkDeEntrada(userId: string) {
    const { token } = await clerk("/sign_in_tokens", {
      method: "POST",
      body: JSON.stringify({ user_id: userId, expires_in_seconds: 60 * 60 * 24 * 7 }),
    });
    return `${APP}/entrar?__clerk_ticket=${token}`;
  }

  const antigos: { id: string; email: string }[] = JSON.parse(readFileSync(arquivo, "utf8"));
  console.log(
    `${antigos.length} usuarios no export | modo: ${aplicar ? "APLICANDO" : "simulacao"}\n`,
  );

  let fichasTotais = 0;
  for (const { id: antigo, email } of antigos) {
    const [[{ fichas }], [{ padroes }]] = await Promise.all([
      sql`SELECT count(*)::int AS fichas FROM patients WHERE user_id = ${antigo}`,
      sql`SELECT count(*)::int AS padroes FROM user_defaults WHERE user_id = ${antigo}`,
    ]);
    if (fichas === 0 && padroes === 0) {
      console.log(`- ${email}: nada a migrar`);
      continue;
    }
    const [novo, origem] = await idDeProducao(email);
    console.log(`- ${email}: ${fichas} ficha(s), ${padroes} padrao(oes) -> ${novo} (${origem})`);
    fichasTotais += fichas;
    if (!aplicar) continue;
    await sql.transaction([
      sql`UPDATE patients      SET user_id = ${novo} WHERE user_id = ${antigo}`,
      sql`UPDATE user_defaults SET user_id = ${novo} WHERE user_id = ${antigo}`,
    ]);
    if (convites) console.log(`    ${await linkDeEntrada(novo)}`);
  }

  console.log(`\n${fichasTotais} ficha(s) ${aplicar ? "remapeadas" : "seriam remapeadas"}.`);
  if (!aplicar)
    console.log("Nada foi gravado. Repita com --aplicar quando a listagem estiver correta.");
}

main();
