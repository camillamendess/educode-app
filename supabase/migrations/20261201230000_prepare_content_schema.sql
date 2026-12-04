-- =============================================================================
-- ETAPA 2: Preparação e Padronização do Conteúdo no Supabase
-- Migration 100% não destrutiva e idempotente.
-- =============================================================================

BEGIN;

-- 1. Colunas de apoio não destrutivas para rastreabilidade (slug) e tempo estimado
ALTER TABLE public.modules
  ADD COLUMN IF NOT EXISTS slug text;

ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS slug text,
  ADD COLUMN IF NOT EXISTS estimated_minutes integer NOT NULL DEFAULT 4;

ALTER TABLE public.exercises
  ADD COLUMN IF NOT EXISTS slug text;

-- Restrição positiva para estimated_minutes
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'lessons_estimated_minutes_check'
      AND conrelid = 'public.lessons'::regclass
  ) THEN
    ALTER TABLE public.lessons
      ADD CONSTRAINT lessons_estimated_minutes_check
      CHECK (estimated_minutes > 0);
  END IF;
END $$;

-- 2. Padronização do tipo de exercício: 'drag_drop' -> 'drag_blocks'
-- Primeiro atualiza eventuais linhas existentes para não violar a nova constraint,
-- depois substitui a constraint de verificação de tipo em public.exercises.
DO $$
DECLARE
  r record;
BEGIN
  -- Remove qualquer CHECK constraint anterior vinculada exclusivamente à coluna `type`
  FOR r IN
    SELECT c.conname
    FROM pg_constraint c
    JOIN pg_attribute a
      ON a.attrelid = c.conrelid
     AND a.attnum = ANY (c.conkey)
    WHERE c.conrelid = 'public.exercises'::regclass
      AND c.contype = 'c'
      AND array_length(c.conkey, 1) = 1
      AND a.attname = 'type'
  LOOP
    EXECUTE format('ALTER TABLE public.exercises DROP CONSTRAINT %I', r.conname);
  END LOOP;

  UPDATE public.exercises
  SET type = 'drag_blocks'
  WHERE type = 'drag_drop';

  ALTER TABLE public.exercises
    ADD CONSTRAINT exercises_type_check
    CHECK (type = ANY (ARRAY['multiple_choice'::text, 'fill_blank'::text, 'drag_blocks'::text]));
END $$;

-- 3. Restrições UNIQUE para impedir duplicação de slugs e posições
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'modules_slug_key' AND conrelid = 'public.modules'::regclass
  ) THEN
    ALTER TABLE public.modules ADD CONSTRAINT modules_slug_key UNIQUE (slug);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'lessons_slug_key' AND conrelid = 'public.lessons'::regclass
  ) THEN
    ALTER TABLE public.lessons ADD CONSTRAINT lessons_slug_key UNIQUE (slug);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'exercises_slug_key' AND conrelid = 'public.exercises'::regclass
  ) THEN
    ALTER TABLE public.exercises ADD CONSTRAINT exercises_slug_key UNIQUE (slug);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'lessons_module_id_position_key' AND conrelid = 'public.lessons'::regclass
  ) THEN
    ALTER TABLE public.lessons
      ADD CONSTRAINT lessons_module_id_position_key UNIQUE (module_id, position);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'exercises_lesson_id_position_key' AND conrelid = 'public.exercises'::regclass
  ) THEN
    ALTER TABLE public.exercises
      ADD CONSTRAINT exercises_lesson_id_position_key UNIQUE (lesson_id, position);
  END IF;
END $$;

-- 4. Índices de suporte para consultas ordenadas do catálogo
CREATE INDEX IF NOT EXISTS idx_modules_position
  ON public.modules (position);

CREATE INDEX IF NOT EXISTS idx_lessons_module_position
  ON public.lessons (module_id, position);

CREATE INDEX IF NOT EXISTS idx_exercises_lesson_position
  ON public.exercises (lesson_id, position);

-- 5. Segurança: RLS e privilégios SQL do conteúdo e dos gabaritos
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_answer_keys ENABLE ROW LEVEL SECURITY;

-- Catálogo público apenas para leitura de usuários autenticados (sem escrita pelo cliente)
REVOKE ALL ON TABLE public.modules, public.lessons, public.exercises FROM anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.modules, public.lessons, public.exercises FROM authenticated;
GRANT SELECT ON TABLE public.modules, public.lessons, public.exercises TO authenticated;

-- Gabaritos estritamente privados no servidor (nenhum privilégio direto para anon ou authenticated)
REVOKE ALL ON TABLE public.exercise_answer_keys FROM anon, authenticated;

-- Garante políticas SELECT para authenticated caso ainda não existam no banco
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'modules' AND cmd = 'SELECT'
  ) THEN
    CREATE POLICY "Authenticated users can read modules"
      ON public.modules
      FOR SELECT
      TO authenticated
      USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'lessons' AND cmd = 'SELECT'
  ) THEN
    CREATE POLICY "Authenticated users can read lessons"
      ON public.lessons
      FOR SELECT
      TO authenticated
      USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'exercises' AND cmd = 'SELECT'
  ) THEN
    CREATE POLICY "Authenticated users can read exercises"
      ON public.exercises
      FOR SELECT
      TO authenticated
      USING (true);
  END IF;
END $$;

COMMIT;
