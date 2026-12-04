-- =============================================================================
-- ETAPA 3: Função RPC somente leitura para validação segura de exercício
-- Mantém public.exercise_answer_keys 100% inacessível via SELECT direto,
-- validando a resposta submetida no servidor e retornando apenas o feedback
-- necessário após a confirmação do aluno.
-- =============================================================================

BEGIN;

CREATE OR REPLACE FUNCTION public.check_exercise_answer(
  p_exercise_id uuid,
  p_submitted jsonb,
  p_reveal boolean DEFAULT true
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_type text;
  v_content jsonb;
  v_answer_key jsonb;
  v_is_correct boolean := false;

  -- multiple_choice
  v_choice integer;
  v_correct_idx integer;

  -- fill_blank
  v_filled jsonb;
  v_expected_pieces jsonb;
  v_options jsonb;
  v_options_len integer;
  v_blanks_len integer;
  v_used_indices integer[] := ARRAY[]::integer[];
  v_piece_idx integer;

  -- drag_blocks
  v_slots jsonb;
  v_blocks jsonb;
  v_ordered_blocks jsonb;
  v_blocks_len integer;
  v_wrong_slots integer[] := ARRAY[]::integer[];
  v_slot_val integer;
  v_first_wrong integer;
  v_hint_text text;
  v_right_line integer;

  i integer;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Autenticação necessária para validar exercícios.';
  END IF;

  SELECT e.type, e.content, ak.answer_key
    INTO v_type, v_content, v_answer_key
    FROM public.exercises e
    JOIN public.exercise_answer_keys ak
      ON ak.exercise_id = e.id
   WHERE e.id = p_exercise_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Exercício ou gabarito não encontrado (%).', p_exercise_id;
  END IF;

  IF v_type = 'multiple_choice' THEN
    v_correct_idx := (v_answer_key->>'correct_option_index')::integer;

    IF p_submitted IS NOT NULL
       AND jsonb_typeof(p_submitted->'choice') = 'number' THEN
      v_choice := (p_submitted->>'choice')::integer;
      v_is_correct := (v_choice = v_correct_idx);
    END IF;

    RETURN jsonb_build_object(
      'type', 'multiple_choice',
      'is_correct', v_is_correct,
      'correct_option_index',
        CASE WHEN p_reveal OR v_is_correct THEN to_jsonb(v_correct_idx) ELSE 'null'::jsonb END
    );

  ELSIF v_type = 'fill_blank' THEN
    v_filled := COALESCE(p_submitted->'filled', '[]'::jsonb);
    v_expected_pieces := v_answer_key->'expected_pieces';
    v_options := v_content->'options';
    v_options_len := jsonb_array_length(v_options);
    v_blanks_len := jsonb_array_length(v_expected_pieces);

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

    RETURN jsonb_build_object(
      'type', 'fill_blank',
      'is_correct', v_is_correct,
      'correct_option_indices',
        CASE
          WHEN p_reveal OR v_is_correct THEN v_answer_key->'correct_option_indices'
          ELSE 'null'::jsonb
        END
    );

  ELSIF v_type = 'drag_blocks' THEN
    v_slots := COALESCE(p_submitted->'slots', '[]'::jsonb);
    v_blocks := v_content->'blocks';
    v_ordered_blocks := v_answer_key->'ordered_blocks';
    v_blocks_len := jsonb_array_length(v_ordered_blocks);

    IF jsonb_typeof(v_slots) <> 'array'
       OR jsonb_array_length(v_slots) <> v_blocks_len THEN
      FOR i IN 0 .. (v_blocks_len - 1) LOOP
        v_wrong_slots := array_append(v_wrong_slots, i);
      END LOOP;
    ELSE
      FOR i IN 0 .. (v_blocks_len - 1) LOOP
        IF jsonb_typeof(v_slots->i) <> 'number' THEN
          v_wrong_slots := array_append(v_wrong_slots, i);
        ELSE
          v_slot_val := (v_slots->>i)::integer;
          IF v_slot_val < 0
             OR v_slot_val >= jsonb_array_length(v_blocks)
             OR (v_blocks->>v_slot_val) IS DISTINCT FROM (v_ordered_blocks->>i) THEN
            v_wrong_slots := array_append(v_wrong_slots, i);
          END IF;
        END IF;
      END LOOP;
    END IF;

    v_is_correct := (cardinality(v_wrong_slots) = 0);

    IF NOT v_is_correct AND NOT p_reveal THEN
      v_first_wrong := v_wrong_slots[1];
      IF jsonb_typeof(v_slots->v_first_wrong) = 'number' THEN
        v_slot_val := (v_slots->>v_first_wrong)::integer;
        v_hint_text := COALESCE(v_blocks->>v_slot_val, '');
      ELSE
        v_hint_text := '';
      END IF;

      SELECT t.ord::integer
        INTO v_right_line
        FROM jsonb_array_elements_text(v_ordered_blocks) WITH ORDINALITY AS t(val, ord)
       WHERE t.val = v_hint_text
       LIMIT 1;

      RETURN jsonb_build_object(
        'type', 'drag_blocks',
        'is_correct', false,
        'wrong_slots', to_jsonb(v_wrong_slots),
        'hint', jsonb_build_object(
          'text', v_hint_text,
          'right_line', COALESCE(v_right_line, 1)
        )
      );
    END IF;

    RETURN jsonb_build_object(
      'type', 'drag_blocks',
      'is_correct', v_is_correct,
      'wrong_slots', to_jsonb(v_wrong_slots),
      'ordered_blocks', v_ordered_blocks
    );
  END IF;

  RAISE EXCEPTION 'Tipo de exercício desconhecido: %', v_type;
END;
$$;

REVOKE ALL ON FUNCTION public.check_exercise_answer(uuid, jsonb, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.check_exercise_answer(uuid, jsonb, boolean) TO authenticated;

COMMIT;
