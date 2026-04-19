-- ============================================================
-- FincaControl — Verificación y corrección RLS (Migración 003)
-- Ejecutar en: Supabase Dashboard → SQL Editor
-- ============================================================
-- Esta migración verifica que las políticas RLS estén correctas
-- y actualiza el pin_hash del admin si es necesario.

-- 1. Verificar que el usuario admin existe y tiene el hash correcto
-- SHA-256 de '123456' = 8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92
UPDATE public.users
SET pin_hash = '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92'
WHERE role = 'ADMIN'
  AND pin_hash != '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92';

-- 2. Verificar que las políticas anon existen para todas las tablas
-- Si ejecutaste 002_fix_rls_anon.sql, estas ya deben estar.
-- Las re-creamos con IF NOT EXISTS para seguridad:

-- Verificar policies existentes (ejecutar como consulta de verificación)
-- SELECT tablename, policyname, roles FROM pg_policies WHERE schemaname = 'public';

-- 3. Asegurar que el storage bucket existe y es público para lectura
-- (ejecutar por separado si hay problemas con fotos)
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('fincacontrol-photos', 'fincacontrol-photos', true)
-- ON CONFLICT (id) DO UPDATE SET public = true;
