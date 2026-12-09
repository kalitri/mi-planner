-- Migración 002: ampliar módulo Salud
-- Ejecutar en Supabase > SQL Editor

-- ── dv_body_metrics: campos que faltaban ─────────────────────────────────────
ALTER TABLE dv_body_metrics
  ADD COLUMN IF NOT EXISTS protein          decimal(5,2),   -- proteína %
  ADD COLUMN IF NOT EXISTS basal_metabolism integer,         -- metabolismo basal kcal
  ADD COLUMN IF NOT EXISTS body_age         integer,         -- edad corporal (años)
  ADD COLUMN IF NOT EXISTS body_score       integer,         -- puntuación corporal 0-100
  ADD COLUMN IF NOT EXISTS measured_at      time;            -- hora de la medición

-- ── dv_body_goals: añadir meta de % grasa ────────────────────────────────────
ALTER TABLE dv_body_goals
  ADD COLUMN IF NOT EXISTS target_body_fat  decimal(5,2);
