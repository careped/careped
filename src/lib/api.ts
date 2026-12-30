import { auth, clerkClient } from "@clerk/tanstack-react-start/server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { sql } from "./db.server";
import { summarize } from "./form-data";
import { DEFAULTABLE_KEYS } from "./form-schema";
import type { FormData } from "./form-schema";

export interface PatientRow {
  id: string;
  name: string;
  bed: string | null;
  /** O driver devolve `Date`; a serialização da server function pode entregar string. */
  updated_at: string | Date;
}

// A ficha guarda texto, listas, escalas e plano de cuidado: o formato de cada
// campo e responsabilidade do schema do formulario, aqui so garantimos um objeto.
const formData = z.record(z.string(), z.unknown());
const patientId = z.object({ id: z.string().uuid() });

async function requireUser() {
  const { userId } = await auth();
  if (!userId) throw new Error("Não autenticado.");
  return userId;
}

/**
 * Reassocia as fichas deixadas na instância anterior do Clerk.
 *
 * Os identificadores de usuário são emitidos pelo provedor de identidade e
 * mudam junto com a instância, de modo que, depois da troca, as fichas de cada
 * pessoa continuam gravadas sob o identificador antigo. `legacy_user_map` liga
 * um ao outro pelo e-mail, que o Clerk verifica no cadastro.
 *
 * Roda só para quem abre a listagem vazia, e apaga a própria linha do mapa ao
 * terminar: depois que todos entrarem uma vez a tabela fica vazia, e aí esta
 * função e a tabela podem ser removidas.
 */
async function adotarFichasAnteriores(userId: string) {
  const [pendente] = await sql`SELECT 1 FROM legacy_user_map LIMIT 1`;
  if (!pendente) return false;

  const user = await clerkClient().users.getUser(userId);
  const email = user.primaryEmailAddress?.emailAddress?.toLowerCase();
  if (!email) return false;

  const [linha] = await sql`SELECT old_user_id FROM legacy_user_map WHERE email = ${email}`;
  if (!linha) return false;
  const anterior = (linha as { old_user_id: string }).old_user_id;

  await sql.transaction([
    sql`UPDATE patients SET user_id = ${userId} WHERE user_id = ${anterior}`,
    // As respostas padrão são uma linha por usuário. Se esta pessoa já tiver
    // configurado as suas depois de entrar, as dela prevalecem.
    sql`UPDATE user_defaults SET user_id = ${userId}
         WHERE user_id = ${anterior}
           AND NOT EXISTS (SELECT 1 FROM user_defaults WHERE user_id = ${userId})`,
    sql`DELETE FROM legacy_user_map WHERE email = ${email}`,
  ]);
  return true;
}

const fichasDe = (userId: string) => sql`
    SELECT id, name, bed, updated_at
      FROM patients
     WHERE user_id = ${userId}
     ORDER BY updated_at DESC
  `;

export const listPatients = createServerFn({ method: "GET" }).handler(async () => {
  const userId = await requireUser();
  const rows = await fichasDe(userId);
  if (rows.length === 0 && (await adotarFichasAnteriores(userId))) {
    return (await fichasDe(userId)) as unknown as PatientRow[];
  }
  return rows as unknown as PatientRow[];
});

export const createPatient = createServerFn({ method: "POST" }).handler(async () => {
  const userId = await requireUser();
  const rows = await sql`
    INSERT INTO patients (user_id, name) VALUES (${userId}, 'Novo paciente')
    RETURNING id
  `;
  return { id: (rows[0] as { id: string }).id };
});

export const deletePatient = createServerFn({ method: "POST" })
  .validator(patientId)
  .handler(async ({ data: { id } }) => {
    const userId = await requireUser();
    await sql`DELETE FROM patients WHERE id = ${id} AND user_id = ${userId}`;
    return { ok: true };
  });

/** Ficha do paciente + respostas padrão do usuário, em uma ida só ao servidor. */
export const getPatient = createServerFn({ method: "GET" })
  .validator(patientId)
  .handler(async ({ data: { id } }) => {
    const userId = await requireUser();
    const [patients, defaults] = await Promise.all([
      sql`SELECT name, data FROM patients WHERE id = ${id} AND user_id = ${userId}`,
      sql`SELECT data FROM user_defaults WHERE user_id = ${userId}`,
    ]);
    const patient = patients[0] as { name: string; data: FormData } | undefined;
    if (!patient) throw new Error("Paciente não encontrado.");
    return {
      patient,
      defaults: ((defaults[0] as { data: FormData } | undefined)?.data ?? {}) as FormData,
    };
  });

export const savePatient = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().uuid(), data: formData }))
  .handler(async ({ data: { id, data } }) => {
    const userId = await requireUser();
    const s = summarize(data as FormData);
    await sql`
      UPDATE patients
         SET data = ${JSON.stringify(data)}::jsonb,
             name = ${s.name},
             bed = ${s.bed},
             birth_date = ${s.birthDate},
             sex = ${s.sex},
             updated_at = now()
       WHERE id = ${id} AND user_id = ${userId}
    `;
    return { ok: true };
  });

export const getDefaults = createServerFn({ method: "GET" }).handler(async () => {
  const userId = await requireUser();
  const rows = await sql`SELECT data FROM user_defaults WHERE user_id = ${userId}`;
  return ((rows[0] as { data: FormData } | undefined)?.data ?? {}) as FormData;
});

export const saveDefaults = createServerFn({ method: "POST" })
  .validator(z.object({ data: formData }))
  .handler(async ({ data: { data } }) => {
    const userId = await requireUser();
    // Dados do paciente nunca viram padrao, mesmo que cheguem do cliente.
    const limpo = Object.fromEntries(
      Object.entries(data).filter(([key]) => DEFAULTABLE_KEYS.has(key)),
    );
    await sql`
      INSERT INTO user_defaults (user_id, data) VALUES (${userId}, ${JSON.stringify(limpo)}::jsonb)
      ON CONFLICT (user_id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()
    `;
    return { ok: true };
  });
