// Aplica db/schema.sql no banco. Usa a conexao direta (sem pooler), que e a
// recomendada para migracao de esquema. Rode com: bun run db:push
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) throw new Error("Defina DATABASE_URL no .env (rode `neon deploy`).");

const sql = neon(url);
const comandos = readFileSync("db/schema.sql", "utf8")
  .split(";")
  .map((c) => c.trim())
  .filter((c) => c && !c.split("\n").every((l) => l.trim().startsWith("--")));

for (const comando of comandos) {
  const resumo = comando.replace(/\s+/g, " ").slice(0, 70);
  await sql.query(comando);
  console.log("ok:", resumo);
}
console.log(`\n${comandos.length} comandos aplicados.`);
