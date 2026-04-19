-- ============================================================
-- FincaControl — Schema inicial de Supabase
-- Ejecutar en: Supabase Dashboard → SQL Editor
-- ============================================================

-- EXTENSIONES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLAS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.users (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supabase_id  UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  role         TEXT NOT NULL CHECK (role IN ('ADMIN', 'GUARD', 'WAREHOUSE')),
  name         VARCHAR(255) NOT NULL,
  pin_hash     VARCHAR(255) NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.workers (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name       VARCHAR(255) NOT NULL,
  is_active  BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.tools (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sku        VARCHAR(100) UNIQUE NOT NULL,
  name       VARCHAR(255) NOT NULL,
  status     TEXT NOT NULL DEFAULT 'AVAILABLE' CHECK (status IN ('AVAILABLE', 'IN_USE', 'MAINTENANCE')),
  category   VARCHAR(100) NOT NULL DEFAULT '',
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.tool_loans (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tool_id     UUID NOT NULL REFERENCES public.tools(id),
  worker_id   UUID NOT NULL REFERENCES public.workers(id),
  issued_by   UUID NOT NULL REFERENCES public.users(id),
  loan_time   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  return_time TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.generators (
  id                          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code                        VARCHAR(100) UNIQUE NOT NULL,
  brand                       VARCHAR(255) NOT NULL,
  farm                        VARCHAR(255) NOT NULL DEFAULT '',
  base_horometer              INTEGER NOT NULL DEFAULT 0,
  total_horometer             INTEGER NOT NULL DEFAULT 0,
  maintenance_threshold_hours INTEGER NOT NULL DEFAULT 250,
  last_maintenance_date       TIMESTAMPTZ,
  is_running                  BOOLEAN NOT NULL DEFAULT FALSE,
  is_deleted                  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.generator_logs (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  generator_id    UUID NOT NULL REFERENCES public.generators(id),
  user_id         UUID NOT NULL REFERENCES public.users(id),
  start_time      TIMESTAMPTZ NOT NULL,
  end_time        TIMESTAMPTZ,
  start_photo_url TEXT NOT NULL DEFAULT '',
  end_photo_url   TEXT,
  gps_lat         DOUBLE PRECISION,
  gps_lon         DOUBLE PRECISION,
  minutes_added   INTEGER,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.blocks (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name       VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.naves (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  block_id   UUID NOT NULL REFERENCES public.blocks(id),
  name       VARCHAR(255) NOT NULL,
  width      DOUBLE PRECISION NOT NULL DEFAULT 0,
  length     DOUBLE PRECISION NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.sectors (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nave_id      UUID NOT NULL REFERENCES public.naves(id),
  position     TEXT NOT NULL CHECK (position IN ('HIGH', 'LOW')),
  plastic_type TEXT CHECK (plastic_type IN ('FLAT', 'BICOLOR', 'THERMAL')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(nave_id, position)
);

CREATE TABLE IF NOT EXISTS public.plastic_rolls (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lot              VARCHAR(100) NOT NULL,
  manufacture_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  plastic_type     TEXT NOT NULL CHECK (plastic_type IN ('FLAT', 'BICOLOR', 'THERMAL')),
  status           TEXT NOT NULL DEFAULT 'IN_STOCK' CHECK (status IN ('IN_STOCK', 'INSTALLED', 'DEPLETED')),
  quantity         INTEGER NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.nave_plastic_history (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nave_id      UUID NOT NULL REFERENCES public.naves(id),
  sector_id    UUID REFERENCES public.sectors(id),
  roll_id      UUID NOT NULL REFERENCES public.plastic_rolls(id),
  installed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  removed_at   TIMESTAMPTZ,
  installed_by UUID NOT NULL REFERENCES public.users(id),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- FUNCIÓN updated_at AUTOMÁTICO
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$ DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'users','workers','tools','tool_loans','generators','generator_logs',
    'blocks','naves','sectors','plastic_rolls','nave_plastic_history'
  ]
  LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at
       BEFORE UPDATE ON public.%I
       FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at()',
      t, t
    );
  END LOOP;
END $$;

-- ============================================================
-- ÍNDICES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_users_supabase_id ON public.users(supabase_id);
CREATE INDEX IF NOT EXISTS idx_tool_loans_tool_id ON public.tool_loans(tool_id);
CREATE INDEX IF NOT EXISTS idx_tool_loans_worker_id ON public.tool_loans(worker_id);
CREATE INDEX IF NOT EXISTS idx_generator_logs_generator_id ON public.generator_logs(generator_id);
CREATE INDEX IF NOT EXISTS idx_naves_block_id ON public.naves(block_id);
CREATE INDEX IF NOT EXISTS idx_sectors_nave_id ON public.sectors(nave_id);
CREATE INDEX IF NOT EXISTS idx_nave_plastic_history_nave_id ON public.nave_plastic_history(nave_id);
CREATE INDEX IF NOT EXISTS idx_updated_at_tools ON public.tools(updated_at);
CREATE INDEX IF NOT EXISTS idx_updated_at_generators ON public.generators(updated_at);
CREATE INDEX IF NOT EXISTS idx_updated_at_generator_logs ON public.generator_logs(updated_at);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tool_loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generator_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.naves ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sectors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plastic_rolls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nave_plastic_history ENABLE ROW LEVEL SECURITY;

-- Helper: obtener rol del usuario actual
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT AS $$
  SELECT role FROM public.users WHERE supabase_id = auth.uid() LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- USERS: solo ADMIN full access; cada quien ve su propio registro
CREATE POLICY "users_read_own" ON public.users
  FOR SELECT USING (supabase_id = auth.uid() OR public.current_user_role() = 'ADMIN');
CREATE POLICY "users_admin_write" ON public.users
  FOR ALL USING (public.current_user_role() = 'ADMIN');

-- WORKERS: todos leen, ADMIN y WAREHOUSE escriben
CREATE POLICY "workers_read" ON public.workers FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "workers_write" ON public.workers FOR ALL USING (public.current_user_role() IN ('ADMIN', 'WAREHOUSE'));

-- TOOLS
CREATE POLICY "tools_read" ON public.tools FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "tools_write" ON public.tools FOR ALL USING (public.current_user_role() IN ('ADMIN', 'WAREHOUSE'));

-- TOOL_LOANS
CREATE POLICY "tool_loans_read" ON public.tool_loans FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "tool_loans_write" ON public.tool_loans FOR ALL USING (public.current_user_role() IN ('ADMIN', 'WAREHOUSE'));

-- GENERATORS
CREATE POLICY "generators_read" ON public.generators FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "generators_admin_write" ON public.generators FOR ALL USING (public.current_user_role() = 'ADMIN');

-- GENERATOR_LOGS
CREATE POLICY "generator_logs_read" ON public.generator_logs FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "generator_logs_write" ON public.generator_logs FOR ALL USING (public.current_user_role() IN ('ADMIN', 'GUARD'));

-- BLOCKS / NAVES / SECTORS
CREATE POLICY "blocks_read" ON public.blocks FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "blocks_admin" ON public.blocks FOR ALL USING (public.current_user_role() = 'ADMIN');

CREATE POLICY "naves_read" ON public.naves FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "naves_admin" ON public.naves FOR ALL USING (public.current_user_role() = 'ADMIN');

CREATE POLICY "sectors_read" ON public.sectors FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "sectors_admin" ON public.sectors FOR ALL USING (public.current_user_role() = 'ADMIN');

-- PLASTIC_ROLLS
CREATE POLICY "rolls_read" ON public.plastic_rolls FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "rolls_write" ON public.plastic_rolls FOR ALL USING (public.current_user_role() IN ('ADMIN', 'WAREHOUSE'));

-- NAVE_PLASTIC_HISTORY
CREATE POLICY "history_read" ON public.nave_plastic_history FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "history_write" ON public.nave_plastic_history FOR ALL USING (public.current_user_role() IN ('ADMIN', 'WAREHOUSE'));

-- ============================================================
-- BUCKET DE ALMACENAMIENTO (ejecutar por separado en Storage)
-- ============================================================
-- INSERT INTO storage.buckets (id, name, public) VALUES ('fincacontrol-photos', 'fincacontrol-photos', false);
-- CREATE POLICY "auth_users_upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'fincacontrol-photos' AND auth.role() = 'authenticated');
-- CREATE POLICY "auth_users_read" ON storage.objects FOR SELECT USING (bucket_id = 'fincacontrol-photos' AND auth.role() = 'authenticated');

-- ============================================================
-- USUARIO ADMIN INICIAL (ajustar antes de ejecutar)
-- Pasos:
-- 1. Crear usuario en Supabase Auth Dashboard con email admin@fincacontrol.com
-- 2. Copiar el UUID generado y reemplazar 'SUPABASE-AUTH-UUID-AQUI'
-- 3. El pin_hash es SHA-256 de '1234' (para pruebas — cambia en producción)
-- ============================================================
-- INSERT INTO public.users (id, supabase_id, role, name, pin_hash)
-- VALUES (
--   uuid_generate_v4(),
--   'SUPABASE-AUTH-UUID-AQUI',
--   'ADMIN',
--   'Administrador',
--   '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4' -- SHA256('1234')
-- );
