-- ============================================================
-- FincaControl — Migración 004: Ampliar plastic_rolls
-- Ejecutar en: Supabase Dashboard → SQL Editor
-- ============================================================
-- Agrega columnas de medidas a plastic_rolls

ALTER TABLE public.plastic_rolls
  ADD COLUMN IF NOT EXISTS width_m   DOUBLE PRECISION DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS length_m  DOUBLE PRECISION DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS install_date TIMESTAMPTZ DEFAULT NULL;

-- Verificar que las columnas se agregaron
-- SELECT column_name, data_type FROM information_schema.columns
-- WHERE table_name = 'plastic_rolls' AND table_schema = 'public';
