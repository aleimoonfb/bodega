-- ============================================================
-- FincaControl — Fix RLS para sync offline-first (anon key)
-- PROBLEMA: Las políticas anteriores exigen auth.role()='authenticated'
--           pero la app móvil usa el anon key sin Supabase Auth JWT.
--           Resultado: sync retorna 0 filas → DB local vacía → PIN siempre falla.
-- SOLUCIÓN: Reemplazar políticas de lectura/escritura para el rol 'anon'.
-- ============================================================

-- USERS: permitir SELECT para bootstrap del PIN (lectura del hash)
--        y ALL para que el sync pueda hacer upsert
DROP POLICY IF EXISTS "users_read_own"    ON public.users;
DROP POLICY IF EXISTS "users_admin_write" ON public.users;

CREATE POLICY "users_anon_select" ON public.users
  FOR SELECT TO anon USING (true);

CREATE POLICY "users_anon_write" ON public.users
  FOR ALL TO anon USING (true) WITH CHECK (true);

-- WORKERS
DROP POLICY IF EXISTS "workers_read"  ON public.workers;
DROP POLICY IF EXISTS "workers_write" ON public.workers;

CREATE POLICY "workers_anon_all" ON public.workers
  FOR ALL TO anon USING (true) WITH CHECK (true);

-- TOOLS
DROP POLICY IF EXISTS "tools_read"  ON public.tools;
DROP POLICY IF EXISTS "tools_write" ON public.tools;

CREATE POLICY "tools_anon_all" ON public.tools
  FOR ALL TO anon USING (true) WITH CHECK (true);

-- TOOL_LOANS
DROP POLICY IF EXISTS "tool_loans_read"  ON public.tool_loans;
DROP POLICY IF EXISTS "tool_loans_write" ON public.tool_loans;

CREATE POLICY "tool_loans_anon_all" ON public.tool_loans
  FOR ALL TO anon USING (true) WITH CHECK (true);

-- GENERATORS
DROP POLICY IF EXISTS "generators_read"       ON public.generators;
DROP POLICY IF EXISTS "generators_admin_write" ON public.generators;

CREATE POLICY "generators_anon_all" ON public.generators
  FOR ALL TO anon USING (true) WITH CHECK (true);

-- GENERATOR_LOGS
DROP POLICY IF EXISTS "generator_logs_read"  ON public.generator_logs;
DROP POLICY IF EXISTS "generator_logs_write" ON public.generator_logs;

CREATE POLICY "generator_logs_anon_all" ON public.generator_logs
  FOR ALL TO anon USING (true) WITH CHECK (true);

-- BLOCKS
DROP POLICY IF EXISTS "blocks_read"  ON public.blocks;
DROP POLICY IF EXISTS "blocks_admin" ON public.blocks;

CREATE POLICY "blocks_anon_all" ON public.blocks
  FOR ALL TO anon USING (true) WITH CHECK (true);

-- NAVES
DROP POLICY IF EXISTS "naves_read"  ON public.naves;
DROP POLICY IF EXISTS "naves_admin" ON public.naves;

CREATE POLICY "naves_anon_all" ON public.naves
  FOR ALL TO anon USING (true) WITH CHECK (true);

-- SECTORS
DROP POLICY IF EXISTS "sectors_read"  ON public.sectors;
DROP POLICY IF EXISTS "sectors_admin" ON public.sectors;

CREATE POLICY "sectors_anon_all" ON public.sectors
  FOR ALL TO anon USING (true) WITH CHECK (true);

-- PLASTIC_ROLLS
DROP POLICY IF EXISTS "rolls_read"  ON public.plastic_rolls;
DROP POLICY IF EXISTS "rolls_write" ON public.plastic_rolls;

CREATE POLICY "rolls_anon_all" ON public.plastic_rolls
  FOR ALL TO anon USING (true) WITH CHECK (true);

-- NAVE_PLASTIC_HISTORY
DROP POLICY IF EXISTS "history_read"  ON public.nave_plastic_history;
DROP POLICY IF EXISTS "history_write" ON public.nave_plastic_history;

CREATE POLICY "history_anon_all" ON public.nave_plastic_history
  FOR ALL TO anon USING (true) WITH CHECK (true);

-- ============================================================
-- VERIFICAR: el hash del PIN '123456' debe ser este valor exacto
-- (SHA-256 hex minúsculas — mismo que produce expo-crypto)
-- ============================================================
-- SELECT encode(digest('123456', 'sha256'), 'hex');
-- Resultado esperado: 8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92
--
-- Si el hash en tu tabla users es distinto, actualízalo:
-- UPDATE public.users
--   SET pin_hash = '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92'
-- WHERE role = 'ADMIN';
