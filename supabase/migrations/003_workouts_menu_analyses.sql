-- Migración 003: módulo completo Salud y Deporte
-- Ejecutar en Supabase > SQL Editor

-- ── dv_workouts ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS dv_workouts (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date             date NOT NULL,
  started_at       time,
  tipo             text NOT NULL DEFAULT 'otro',
  distancia_km     decimal(7,3),
  duracion_min     integer,
  kcal_activas     integer,
  ritmo_medio      decimal(6,4),          -- min/km como decimal (8.95 = 8'57")
  fc_media         integer,
  fc_max           integer,
  pasos            integer,
  zonas_fc         jsonb,                  -- {z1,z2,z3,z4,z5} en minutos
  route_image_path text,                   -- ruta en bucket "workout-routes"
  notes            text,
  created_at       timestamptz DEFAULT now()
);
ALTER TABLE dv_workouts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own workouts"
  ON dv_workouts FOR ALL
  USING  (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ── dv_diet_prefs ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS dv_diet_prefs (
  user_id    uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  excluidos  text,
  tipo_dieta text,
  n_comidas  integer DEFAULT 4,
  notas      text,
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE dv_diet_prefs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own diet prefs"
  ON dv_diet_prefs FOR ALL
  USING  (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ── dv_analyses ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS dv_analyses (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at    timestamptz DEFAULT now(),
  resumen       text NOT NULL,
  data_snapshot jsonb
);
ALTER TABLE dv_analyses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own analyses"
  ON dv_analyses FOR ALL
  USING  (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ── dv_meals: ticks de cumplimiento ──────────────────────────────────────────
ALTER TABLE dv_meals ADD COLUMN IF NOT EXISTS desayuno_done boolean DEFAULT false;
ALTER TABLE dv_meals ADD COLUMN IF NOT EXISTS almuerzo_done boolean DEFAULT false;
ALTER TABLE dv_meals ADD COLUMN IF NOT EXISTS merienda_done boolean DEFAULT false;
ALTER TABLE dv_meals ADD COLUMN IF NOT EXISTS cena_done     boolean DEFAULT false;

-- ── Storage buckets (crear manualmente en Supabase > Storage) ────────────────
-- Bucket: "workout-routes"  → private, RLS via user_id en el path
-- Bucket: "mi-fitness-screenshots" → private, RLS via user_id en el path
--
-- Política para workout-routes:
--   SELECT/INSERT/DELETE: (auth.uid()::text = (storage.fspath(name))[1])
-- (Supabase genera estas políticas automáticamente si usas la UI)
