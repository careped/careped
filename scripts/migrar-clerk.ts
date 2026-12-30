/**
 * Prepara a troca de instancia do Clerk.
 *
 * Os identificadores de usuario sao emitidos pelo provedor e mudam junto com a
 * instancia, entao depois da troca as fichas continuam gravadas sob o id
 * antigo. Este script carrega legacy_user_map, que liga o id antigo ao e-mail
 * da pessoa; a reassociacao em si acontece na aplicacao, no primeiro acesso de
 * cada um (ver adotarFichasAnteriores em src/lib/api.ts).
 *
 * Uso:
 *   export DATABASE_URL=...        # o banco de producao
 *   npx tsx scripts/migrar-clerk.ts usuarios-antigos.json            # simulacao
 *   npx tsx scripts/migrar-clerk.ts usuarios-antigos.json --aplicar  # grava
 *
 * usuarios-antigos.json e o export da instancia atual, antes de troca-la:
 *   curl -s -H "Authorization: Bearer $CLERK_SECRET_KEY" \
 *     "https://api.clerk.com/v1/users?limit=500" \
 *     | jq '[.[] | {id, email: .email_addresses[0].email_address}]'
 *
 * Guarde esse arquivo fora do repositorio: ele tem o e-mail de todo mundo.
 */
import { readFileSync } from "node:fs";

import { neon } from "@neondatabase/serverless";

const { DATABASE_URL } = process.env;
const [arquivo, ...flags] = process.argv.slice(2);
const aplicar = flags.includes("--aplicar");

if (!DATABASE_URL || !arquivo) {
  console.error("Uso: npx tsx scripts/migrar-clerk.ts <usuarios.json> [--aplicar]");
  console.error("DATABASE_URL precisa estar definida.");
  process.exit(2);
}

const sql = neon(DATABASE_URL);

async function main() {
  const antigos: { id: string; email: string | null }[] = JSON.parse(readFileSync(arquivo, "utf8"));
  console.log(
    `${antigos.length} usuarios no export | modo: ${aplicar ? "APLICANDO" : "simulacao"}\n`,
  );

  let comFichas = 0;
  let fichasTotais = 0;

  for (const { id: anterior, email } of antigos) {
    const [[{ fichas }], [{ padroes }]] = await Promise.all([
      sql`SELECT count(*)::int AS fichas FROM patients WHERE user_id = ${anterior}`,
      sql`SELECT count(*)::int AS padroes FROM user_defaults WHERE user_id = ${anterior}`,
    ]);

    // Sem e-mail nao ha como reconhecer a pessoa na instancia nova. Se essa
    // conta tiver fichas, elas se perdem: precisa de tratamento manual.
    if (!email) {
      console.log(`! ${anterior}: sem e-mail, ${fichas} ficha(s) -- NAO sera migrado`);
      continue;
    }
    if (fichas === 0 && padroes === 0) continue;

    console.log(`- ${email}: ${fichas} ficha(s), ${padroes} padrao(oes)`);
    comFichas += 1;
    fichasTotais += fichas;

    if (!aplicar) continue;
    await sql`
      INSERT INTO legacy_user_map (email, old_user_id)
      VALUES (${email.toLowerCase()}, ${anterior})
      ON CONFLICT (email) DO UPDATE SET old_user_id = EXCLUDED.old_user_id
    `;
  }

  console.log(`\n${comFichas} pessoa(s) com conteudo, ${fichasTotais} ficha(s) no total.`);
  if (aplicar) {
    const [{ n }] = await sql`SELECT count(*)::int AS n FROM legacy_user_map`;
    console.log(`legacy_user_map tem ${n} linha(s). Cada uma some no primeiro acesso da pessoa.`);
  } else {
    console.log("Nada foi gravado. Repita com --aplicar quando a listagem estiver correta.");
  }
}

main();
