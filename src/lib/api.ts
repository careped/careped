import { auth } from "@clerk/tanstack-react-start/server";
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
  medical_record_no: string | null;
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

export const listPatients = createServerFn({ method: "GET" }).handler(async () => {
  const userId = await requireUser();
  const rows = await sql`
    SELECT id, name, bed, medical_record_no, updated_at
      FROM patients
     WHERE user_id = ${userId}
     ORDER BY updated_at DESC
  `;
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
             medical_record_no = ${s.medicalRecordNo},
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
