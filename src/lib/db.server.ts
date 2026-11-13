import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada.");

// ponytail: driver HTTP da Neon — sem pool para gerenciar em serverless (Vercel).
// Trocar por `Pool` só se precisar de transação de várias queries.
export const sql = neon(process.env.DATABASE_URL);
