-- =============================================================================
-- ETAPA 4: Persistência Remota do Progresso (RPC transacional + RLS/Privilégios)
-- Migration 100% não destrutiva e idempotente.
-- =============================================================================

BEGIN;

-- 1. Índices auxiliares para leitura e agregação de tentativas por usuário
CREATE INDEX IF NOT EXISTS idx_lesson_attempts_user_lesson_status
  ON public.lesson_attempts (user_id, lesson_id, status);

CREATE INDEX IF NOT EXISTS idx_exercise_attempts_lesson_attempt
  ON public.exercise_attempts (lesson_attempt_id);

-- 2. Segurança em public.profiles e tabelas de progresso:
-- O cliente pode ler seu próprio progresso e atualizar apenas display_name,
-- timezone e updated_at. Campos de gamificação (xp_total, streak_count,
-- last_activity_date) são atualizados exclusivamente pela RPC complete_lesson.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.xp_events ENABLE ROW LEVEL SECURITY;

REVOKE UPDATE ON TABLE public.profiles FROM anon, authenticated;
GRANT UPDATE (display_name, timezone, updated_at) ON TABLE public.profiles TO authenticated;

REVOKE ALL ON TABLE
  public.lesson_attempts,
  public.exercise_attempts,
  public.exercise_completions,
  public.xp_events
FROM anon;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE
  public.lesson_attempts,
  public.exercise_attempts,
  public.exercise_completions,
  public.xp_events
FROM authenticated;

GRANT SELECT ON TABLE
  public.lesson_attempts,
  public.exercise_attempts,
  public.exercise_completions,
  public.xp_events
TO authenticated;

-- Garante políticas SELECT restritas ao próprio usuário caso ainda não existam
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'lesson_attempts' AND cmd = 'SELECT'
  ) THEN
    CREATE POLICY "Users can read own lesson_attempts"
      ON public.lesson_attempts FOR SELECT TO authenticated
      USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'exercise_attempts' AND cmd = 'SELECT'
  ) THEN
    CREATE POLICY "Users can read own exercise_attempts"
      ON public.exercise_attempts FOR SELECT TO authenticated
      USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'exercise_completions' AND cmd = 'SELECT'
  ) THEN
    CREATE POLICY "Users can read own exercise_completions"
      ON public.exercise_completions FOR SELECT TO authenticated
      USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'xp_events' AND cmd = 'SELECT'
  ) THEN
    CREATE POLICY "Users can read own xp_events"
      ON public.xp_events FOR SELECT TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;

-- 3. RPC transacional e idempotente para conclusão de lição
-- p_attempt_id: UUID gerado no cliente como chave de idempotência para evitar
-- duplicidade de tentativas e XP em retentativas de rede / sincronização offline.
-- p_answers: array JSONB [{ "exercise_id": "<uuid>", "submitted": { ... } }]
CREATE OR REPLACE FUNCTION public.complete_lesson(
  p_attempt_id uuid,
  p_lesson_id uuid,
  p_answers jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_profile record;
  v_existing_attempt record;

  v_ex record;
  v_submitted jsonb;
  v_is_correct boolean;

  -- multiple_choice
  v_choice integer;
  v_correct_idx integer;

  -- fill_blank
  v_filled jsonb;
  v_expected_pieces jsonb;
  v_options jsonb;
  v_options_len integer;
  v_blanks_len integer;
  v_used_indices integer[];
  v_piece_idx integer;

  -- drag_blocks
  v_slots jsonb;
  v_blocks jsonb;
  v_ordered_blocks jsonb;
  v_blocks_len integer;
  v_slot_val integer;

  v_total_questions integer := 0;
  v_correct_count integer := 0;
  v_score integer := 0;
  v_xp_earned integer := 0;
  v_xp_amount integer := 0;
  v_event_type text;

  v_ex_attempt_id uuid;
  v_inserted_ex_id uuid;
  v_newly_completed_ids uuid[] := ARRAY[]::uuid[];

  v_today date;
  v_new_streak integer;
  v_new_xp_total integer;
  i integer;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Autenticação necessária para concluir uma lição.';
  END IF;

  IF p_attempt_id IS NULL OR p_lesson_id IS NULL THEN
    RAISE EXCEPTION 'Identificadores da tentativa e da lição são obrigatórios.';
  END IF;

  IF p_answers IS NULL OR jsonb_typeof(p_answers) <> 'array' THEN
    RAISE EXCEPTION 'Formato inválido de respostas.';
  END IF;

  -- Bloqueia o perfil do usuário durante a transação para serializar XP/streak
  SELECT id, xp_total, streak_count, last_activity_date, timezone
    INTO v_profile
    FROM public.profiles
   WHERE id = v_user_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Perfil do usuário não encontrado (%).', v_user_id;
  END IF;

  -- Idempotência: se essa tentativa já foi processada, devolve o resultado salvo
  SELECT id, user_id, lesson_id, score, correct_answers, total_questions, xp_earned
    INTO v_existing_attempt
    FROM public.lesson_attempts
   WHERE id = p_attempt_id;

  IF FOUND THEN
    IF v_existing_attempt.user_id <> v_user_id THEN
      RAISE EXCEPTION 'Tentativa pertence a outro usuário.';
    END IF;

    RETURN jsonb_build_object(
      'lesson_attempt_id', v_existing_attempt.id,
      'already_processed', true,
      'score', v_existing_attempt.score,
      'correct_answers', v_existing_attempt.correct_answers,
      'total_questions', v_existing_attempt.total_questions,
      'xp_earned', v_existing_attempt.xp_earned,
      'xp_total', v_profile.xp_total,
      'streak_count', v_profile.streak_count,
      'last_activity_date', v_profile.last_activity_date,
      'newly_completed_exercise_ids', '[]'::jsonb
    );
  END IF;

  -- Verifica se a lição existe e possui exercícios
  SELECT count(*)::integer
    INTO v_total_questions
    FROM public.exercises
   WHERE lesson_id = p_lesson_id;

  IF v_total_questions = 0 THEN
    RAISE EXCEPTION 'Lição sem exercícios ou não encontrada (%).', p_lesson_id;
  END IF;

  -- Cria a tentativa de lição (será atualizada com totais ao fim do loop)
  INSERT INTO public.lesson_attempts (
    id, user_id, lesson_id, status, score, correct_answers, total_questions, xp_earned, completed_at
  )
  VALUES (
    p_attempt_id, v_user_id, p_lesson_id, 'completed', 0, 0, v_total_questions, 0, now()
  );

  -- Avalia cada exercício da lição no servidor contra exercise_answer_keys
  FOR v_ex IN
    SELECT e.id, e.type, e.content, ak.answer_key
      FROM public.exercises e
      JOIN public.exercise_answer_keys ak
        ON ak.exercise_id = e.id
     WHERE e.lesson_id = p_lesson_id
     ORDER BY e.position ASC
  LOOP
    SELECT item->'submitted'
      INTO v_submitted
      FROM jsonb_array_elements(p_answers) AS item
     WHERE item->>'exercise_id' = v_ex.id::text
     LIMIT 1;

    v_submitted := COALESCE(v_submitted, '{}'::jsonb);
    v_is_correct := false;

    IF v_ex.type = 'multiple_choice' THEN
      v_correct_idx := (v_ex.answer_key->>'correct_option_index')::integer;
      IF jsonb_typeof(v_submitted->'choice') = 'number' THEN
        v_choice := (v_submitted->>'choice')::integer;
        v_is_correct := (v_choice = v_correct_idx);
      END IF;

    ELSIF v_ex.type = 'fill_blank' THEN
      v_filled := COALESCE(v_submitted->'filled', '[]'::jsonb);
      v_expected_pieces := v_ex.answer_key->'expected_pieces';
      v_options := v_ex.content->'options';
      v_options_len := jsonb_array_length(v_options);
      v_blanks_len := jsonb_array_length(v_expected_pieces);
      v_used_indices := ARRAY[]::integer[];

      IF jsonb_typeof(v_filled) = 'array'
         AND jsonb_array_length(v_filled) = v_blanks_len THEN
        v_is_correct := true;
        FOR i IN 0 .. (v_blanks_len - 1) LOOP
          IF jsonb_typeof(v_filled->i) <> 'number' THEN
            v_is_correct := false;
            EXIT;
          END IF;

          v_piece_idx := (v_filled->>i)::integer;
          IF v_piece_idx < 0
             OR v_piece_idx >= v_options_len
             OR v_piece_idx = ANY (v_used_indices) THEN
            v_is_correct := false;
            EXIT;
          END IF;

          v_used_indices := array_append(v_used_indices, v_piece_idx);

          IF (v_options->>v_piece_idx) IS DISTINCT FROM (v_expected_pieces->>i) THEN
            v_is_correct := false;
            EXIT;
          END IF;
        END LOOP;
      END IF;

    ELSIF v_ex.type = 'drag_blocks' THEN
      v_slots := COALESCE(v_submitted->'slots', '[]'::jsonb);
      v_blocks := v_ex.content->'blocks';
      v_ordered_blocks := v_ex.answer_key->'ordered_blocks';
      v_blocks_len := jsonb_array_length(v_ordered_blocks);

      IF jsonb_typeof(v_slots) = 'array'
         AND jsonb_array_length(v_slots) = v_blocks_len THEN
        v_is_correct := true;
        FOR i IN 0 .. (v_blocks_len - 1) LOOP
          IF jsonb_typeof(v_slots->i) <> 'number' THEN
            v_is_correct := false;
            EXIT;
          END IF;

          v_slot_val := (v_slots->>i)::integer;
          IF v_slot_val < 0
             OR v_slot_val >= jsonb_array_length(v_blocks)
             OR (v_blocks->>v_slot_val) IS DISTINCT FROM (v_ordered_blocks->>i) THEN
            v_is_correct := false;
            EXIT;
          END IF;
        END LOOP;
      END IF;
    END IF;

    INSERT INTO public.exercise_attempts (
      user_id, exercise_id, lesson_attempt_id, submitted_answer, is_correct
    )
    VALUES (
      v_user_id, v_ex.id, p_attempt_id, v_submitted, v_is_correct
    )
    RETURNING id INTO v_ex_attempt_id;

    IF v_is_correct THEN
      v_correct_count := v_correct_count + 1;

      -- Tenta registrar conclusão inédita; PK (user_id, exercise_id) impede duplicidade
      v_inserted_ex_id := NULL;
      INSERT INTO public.exercise_completions (
        user_id, exercise_id, first_correct_attempt_id
      )
      VALUES (
        v_user_id, v_ex.id, v_ex_attempt_id
      )
      ON CONFLICT (user_id, exercise_id) DO NOTHING
      RETURNING exercise_id INTO v_inserted_ex_id;

      IF v_inserted_ex_id IS NOT NULL THEN
        v_event_type := 'first_completion';
        v_xp_amount := CASE v_ex.type
          WHEN 'multiple_choice' THEN 10
          WHEN 'fill_blank' THEN 15
          WHEN 'drag_blocks' THEN 20
          ELSE 10
        END;
        v_newly_completed_ids := array_append(v_newly_completed_ids, v_ex.id);
      ELSE
        v_event_type := 'replay';
        v_xp_amount := 2;
      END IF;

      INSERT INTO public.xp_events (
        user_id, exercise_id, exercise_attempt_id, amount, event_type
      )
      VALUES (
        v_user_id, v_ex.id, v_ex_attempt_id, v_xp_amount, v_event_type
      );

      v_xp_earned := v_xp_earned + v_xp_amount;
    END IF;
  END LOOP;

  v_score := ROUND((v_correct_count::numeric / v_total_questions::numeric) * 100)::integer;

  UPDATE public.lesson_attempts
     SET score = v_score,
         correct_answers = v_correct_count,
         xp_earned = v_xp_earned
   WHERE id = p_attempt_id;

  -- Calcula ofensiva (streak) no fuso do perfil usando a mesma regra do frontend
  v_today := (now() AT TIME ZONE COALESCE(NULLIF(v_profile.timezone, ''), 'America/Sao_Paulo'))::date;

  IF v_profile.last_activity_date = v_today THEN
    v_new_streak := v_profile.streak_count;
  ELSIF v_profile.last_activity_date = (v_today - 1) THEN
    v_new_streak := v_profile.streak_count + 1;
  ELSE
    v_new_streak := 1;
  END IF;

  v_new_xp_total := v_profile.xp_total + v_xp_earned;

  UPDATE public.profiles
     SET xp_total = v_new_xp_total,
         streak_count = v_new_streak,
         last_activity_date = v_today,
         updated_at = now()
   WHERE id = v_user_id;

  RETURN jsonb_build_object(
    'lesson_attempt_id', p_attempt_id,
    'already_processed', false,
    'score', v_score,
    'correct_answers', v_correct_count,
    'total_questions', v_total_questions,
    'xp_earned', v_xp_earned,
    'xp_total', v_new_xp_total,
    'streak_count', v_new_streak,
    'last_activity_date', v_today,
    'newly_completed_exercise_ids', to_jsonb(v_newly_completed_ids)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.complete_lesson(uuid, uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.complete_lesson(uuid, uuid, jsonb) TO authenticated;

COMMIT;
