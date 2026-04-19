-- ============================================================
-- FincaControl — Limpieza de datos huérfanos + Hard Reset SQL
-- Ejecutar en: Supabase Dashboard → SQL Editor
-- ============================================================

-- 1. Borrar tool_loans que apuntan a workers inexistentes
DELETE FROM public.tool_loans
WHERE worker_id NOT IN (SELECT id FROM public.workers);

-- 2. Borrar tool_loans que apuntan a tools inexistentes
DELETE FROM public.tool_loans
WHERE tool_id NOT IN (SELECT id FROM public.tools);

-- 3. Borrar generator_logs que apuntan a generators inexistentes
DELETE FROM public.generator_logs
WHERE generator_id NOT IN (SELECT id FROM public.generators);

-- 4. Borrar naves que apuntan a blocks inexistentes
DELETE FROM public.naves
WHERE block_id NOT IN (SELECT id FROM public.blocks);

-- 5. Borrar sectors que apuntan a naves inexistentes
DELETE FROM public.sectors
WHERE nave_id NOT IN (SELECT id FROM public.naves);

-- 6. Borrar nave_plastic_history con naves o rolls inexistentes
DELETE FROM public.nave_plastic_history
WHERE nave_id NOT IN (SELECT id FROM public.naves)
   OR roll_id NOT IN (SELECT id FROM public.plastic_rolls);

-- Verificación: contar registros restantes
SELECT 'users' AS tbl, COUNT(*) FROM public.users
UNION ALL SELECT 'workers', COUNT(*) FROM public.workers
UNION ALL SELECT 'tools', COUNT(*) FROM public.tools
UNION ALL SELECT 'tool_loans', COUNT(*) FROM public.tool_loans
UNION ALL SELECT 'generators', COUNT(*) FROM public.generators
UNION ALL SELECT 'generator_logs', COUNT(*) FROM public.generator_logs
UNION ALL SELECT 'blocks', COUNT(*) FROM public.blocks
UNION ALL SELECT 'naves', COUNT(*) FROM public.naves
UNION ALL SELECT 'sectors', COUNT(*) FROM public.sectors
UNION ALL SELECT 'plastic_rolls', COUNT(*) FROM public.plastic_rolls
UNION ALL SELECT 'nave_plastic_history', COUNT(*) FROM public.nave_plastic_history;
