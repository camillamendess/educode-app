import {
  ContentModule,
  Exercise,
  ExerciseType,
  Lesson,
} from '@/content/types';
import { Answer, isAnswerCorrect } from '@/features/exercises/answer';

import { supabase } from '../../lib/supabase';

/** Linhas erradas no drag-and-drop (usado só para conteúdo local, sem dbId) */
function localWrongSlots(
    blocks: string[],
    target: string[],
    slots: (number | null)[]
): number[] {
    return slots.flatMap((block, i) =>
        block === null || blocks[block] !== target[i] ? [i] : []
    );
}

export interface ModuleRow {
  id: string;
  slug: string | null;
  title: string;
  description: string | null;
  position: number;
}

export interface LessonRow {
  id: string;
  module_id: string;
  slug: string | null;
  title: string;
  description: string | null;
  estimated_minutes: number | null;
  position: number;
}

export interface ExerciseRow {
  id: string;
  lesson_id: string;
  slug: string | null;
  type: ExerciseType;
  content: Record<string, unknown>;
  position: number;
}

export interface ExerciseCheckResult {
  isCorrect: boolean;
  resolvedExercise: Exercise;
  wrongSlots?: number[];
}

interface CheckExerciseRpcResponse {
  type: ExerciseType;
  is_correct: boolean;
  correct_option_index?: number | null;
  correct_option_indices?: number[] | null;
  wrong_slots?: number[];
  ordered_blocks?: string[];
  hint?: {
    text: string;
    right_line: number;
  };
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string');
}

export function mapExerciseRow(row: ExerciseRow): Exercise {
  const raw =
    row.content && typeof row.content === 'object' ? row.content : {};
  const id = row.slug ?? row.id;
  const prompt = typeof raw.prompt === 'string' ? raw.prompt : '';
  const explanation =
    typeof raw.explanation === 'string' ? raw.explanation : '';

  if (row.type === 'multiple_choice') {
    return {
      id,
      dbId: row.id,
      type: 'multiple_choice',
      prompt,
      explanation,
      ...(typeof raw.code === 'string' ? { code: raw.code } : {}),
      options: asStringArray(raw.options),
      ...(typeof raw.codeOptions === 'boolean'
        ? { codeOptions: raw.codeOptions }
        : {}),
    };
  }

  if (row.type === 'fill_blank') {
    return {
      id,
      dbId: row.id,
      type: 'fill_blank',
      prompt,
      explanation,
      code: typeof raw.code === 'string' ? raw.code : '',
      options: asStringArray(raw.options),
    };
  }

  return {
    id,
    dbId: row.id,
    type: 'drag_blocks',
    prompt,
    explanation,
    blocks: asStringArray(raw.blocks),
    ...(typeof raw.expectedOutput === 'string'
      ? { expectedOutput: raw.expectedOutput }
      : {}),
    preShuffled: true,
  };
}

export async function fetchModules(): Promise<ModuleRow[]> {
  const { data, error } = await supabase
    .from('modules')
    .select('id, slug, title, description, position')
    .order('position', { ascending: true });

  if (error) throw error;

  return (data ?? []) as ModuleRow[];
}

export async function fetchLessons(moduleId?: string): Promise<LessonRow[]> {
  let query = supabase
    .from('lessons')
    .select('id, module_id, slug, title, description, estimated_minutes, position')
    .order('position', { ascending: true });

  if (moduleId) {
    query = query.eq('module_id', moduleId);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []) as LessonRow[];
}

export async function fetchExercises(lessonId?: string): Promise<ExerciseRow[]> {
  let query = supabase
    .from('exercises')
    .select('id, lesson_id, slug, type, content, position')
    .order('position', { ascending: true });

  if (lessonId) {
    query = query.eq('lesson_id', lessonId);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []) as ExerciseRow[];
}

export function assembleContentCatalog(
  moduleRows: ModuleRow[],
  lessonRows: LessonRow[],
  exerciseRows: ExerciseRow[]
): ContentModule[] {
  const sortedModules = [...moduleRows].sort((a, b) => a.position - b.position);
  const sortedLessons = [...lessonRows].sort((a, b) => a.position - b.position);
  const sortedExercises = [...exerciseRows].sort(
    (a, b) => a.position - b.position
  );

  const exercisesByLesson = new Map<string, Exercise[]>();
  for (const exRow of sortedExercises) {
    const list = exercisesByLesson.get(exRow.lesson_id) ?? [];
    list.push(mapExerciseRow(exRow));
    exercisesByLesson.set(exRow.lesson_id, list);
  }

  const lessonsByModule = new Map<string, Lesson[]>();
  for (const lessonRow of sortedLessons) {
    const list = lessonsByModule.get(lessonRow.module_id) ?? [];
    list.push({
      id: lessonRow.slug ?? lessonRow.id,
      dbId: lessonRow.id,
      title: lessonRow.title,
      objective: lessonRow.description ?? '',
      estimatedMinutes: lessonRow.estimated_minutes ?? 4,
      exercises: exercisesByLesson.get(lessonRow.id) ?? [],
    });
    lessonsByModule.set(lessonRow.module_id, list);
  }

  return sortedModules.map((modRow) => ({
    id: modRow.slug ?? modRow.id,
    dbId: modRow.id,
    order: modRow.position,
    title: modRow.title,
    description: modRow.description ?? '',
    lessons: lessonsByModule.get(modRow.id) ?? [],
  }));
}

export async function fetchContentCatalog(): Promise<ContentModule[]> {
  const [moduleRows, lessonRows, exerciseRows] = await Promise.all([
    fetchModules(),
    fetchLessons(),
    fetchExercises(),
  ]);

  return assembleContentCatalog(moduleRows, lessonRows, exerciseRows);
}

export async function checkExerciseAnswer(
  exercise: Exercise,
  answer: Answer,
  options?: { reveal?: boolean }
): Promise<ExerciseCheckResult> {
  const reveal = options?.reveal ?? true;

  if (!exercise.dbId) {
    const isCorrect = isAnswerCorrect(exercise, answer);
    if (exercise.type === 'drag_blocks' && answer.type === 'drag_blocks') {
      return {
        isCorrect,
        resolvedExercise: exercise,
        wrongSlots: isCorrect
          ? []
          : localWrongSlots(
              exercise.blocks,
              exercise.orderedBlocks ?? exercise.blocks,
              answer.slots
            ),
      };
    }
    return { isCorrect, resolvedExercise: exercise };
  }

  let submitted: Record<string, unknown>;
  if (answer.type === 'multiple_choice') {
    submitted = { choice: answer.choice };
  } else if (answer.type === 'fill_blank') {
    submitted = { filled: answer.filled };
  } else {
    submitted = { slots: answer.slots };
  }

  const { data, error } = await supabase.rpc('check_exercise_answer', {
    p_exercise_id: exercise.dbId,
    p_submitted: submitted,
    p_reveal: reveal,
  });

  if (error || !data) {
    throw error ?? new Error('Resposta vazia ao validar exercício.');
  }

  const rpc = data as CheckExerciseRpcResponse;

  if (exercise.type === 'multiple_choice') {
    return {
      isCorrect: Boolean(rpc.is_correct),
      resolvedExercise: {
        ...exercise,
        ...(typeof rpc.correct_option_index === 'number'
          ? { answer: rpc.correct_option_index }
          : {}),
      },
    };
  }

  if (exercise.type === 'fill_blank') {
    return {
      isCorrect: Boolean(rpc.is_correct),
      resolvedExercise: {
        ...exercise,
        ...(Array.isArray(rpc.correct_option_indices)
          ? { answers: rpc.correct_option_indices }
          : {}),
      },
    };
  }

  return {
    isCorrect: Boolean(rpc.is_correct),
    wrongSlots: Array.isArray(rpc.wrong_slots) ? rpc.wrong_slots : [],
    resolvedExercise: {
      ...exercise,
      ...(Array.isArray(rpc.ordered_blocks)
        ? { orderedBlocks: rpc.ordered_blocks }
        : {}),
      ...(rpc.hint
        ? {
            correctionHint: {
              text: rpc.hint.text,
              rightLine: rpc.hint.right_line,
            },
          }
        : {}),
    },
  };
}

export function getContentErrorMessage(err: unknown): string {
  const message =
    err instanceof Error
      ? err.message.toLowerCase()
      : typeof err === 'object' &&
          err !== null &&
          'message' in err &&
          typeof (err as { message: unknown }).message === 'string'
        ? (err as { message: string }).message.toLowerCase()
        : '';

  if (
    message.includes('network') ||
    message.includes('fetch') ||
    message.includes('failed to fetch')
  ) {
    return 'Sem conexão com o servidor. Verifique sua internet e tente novamente.';
  }

  if (message.includes('autenticação') || message.includes('jwt')) {
    return 'Sua sessão expirou. Entre novamente para carregar o conteúdo.';
  }

  return 'Não foi possível carregar o conteúdo agora. Tente novamente.';
}
