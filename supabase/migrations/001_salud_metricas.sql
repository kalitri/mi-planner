-- Migración: Módulo Salud — Métricas corporales
-- Ejecutar en Supabase > SQL Editor

-- ── Tabla de mediciones corporales ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS dv_body_metrics (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date          date NOT NULL,
  weight        decimal(5,2) NOT NULL,
  body_fat      decimal(5,2),
  muscle_mass   decimal(5,2),
  water         decimal(5,2),
  visceral_fat  integer,
  bone_mass     decimal(4,2),
  bmi           decimal(4,2),
  notes         text,
  created_at    timestamptz DEFAULT now(),
  UNIQUE (user_id, date)
);

ALTER TABLE dv_body_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own metrics"
  ON dv_body_metrics FOR ALL
  USING  (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ── Tabla de metas corporales (1 fila por usuario) ───────────────────────────
CREATE TABLE IF NOT EXISTS dv_body_goals (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  target_weight  decimal(5,2),
  height_cm      decimal(5,2),
  updated_at     timestamptz DEFAULT now()
);

ALTER TABLE dv_body_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own goals"
  ON dv_body_goals FOR ALL
  USING  (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
