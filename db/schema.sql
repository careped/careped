-- CarePed — esquema do banco (Postgres / Neon).
-- Rode uma vez no SQL editor da Neon: os IDs de usuário vêm do Clerk (texto, ex. "user_2ab...").

CREATE TABLE IF NOT EXISTS patients (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           TEXT NOT NULL,
  name              TEXT NOT NULL,
  birth_date        DATE,
  sex               TEXT,
  bed               TEXT,
  data              JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS patients_user_idx ON patients (user_id, updated_at DESC);

-- Migracao (dez/2026): a equipe retirou o numero de prontuario do instrumento.
-- Rode uma vez em bancos criados antes dessa mudanca.
ALTER TABLE patients DROP COLUMN IF EXISTS medical_record_no;

CREATE TABLE IF NOT EXISTS user_defaults (
  user_id    TEXT PRIMARY KEY,
  data       JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
