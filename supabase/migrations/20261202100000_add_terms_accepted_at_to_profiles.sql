-- =============================================================================
-- Registra a data/hora de aceite dos Termos de Uso e Política de Privacidade
-- na tabela public.profiles (LGPD). Migration 100% não destrutiva.
-- =============================================================================

BEGIN;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS terms_accepted_at timestamptz;

COMMIT;
