import { ContentModule } from '@/content';
import { LessonScores } from '@/features/trail/unlock';

import { supabase } from '../../lib/supabase';

export interface RemoteUserProgress {
  userId: string;
  displayName: string;
  xp: number;
  streak: number;
  lastActivityDate: string | null;
  lessonScores: LessonScores;
  completedExerciseIds: string[];
}

export interface SubmittedExerciseAnswer {
  exercise_id: string;
  submitted: Record<string, unknown>;
}

export interface CompleteLessonRpcPayload {
  attemptId: string;
  lessonDbId: string;
  answers: SubmittedExerciseAnswer[];
}

export interface CompleteLessonRpcResult {
  lessonAttemptId: string;
  alreadyProcessed: boolean;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  xpEarned: number;
  xpTotal: number;
  streakCount: number;
  lastActivityDate: string | null;
  newlyCompletedExerciseIds: string[];
}

function buildSlugLookupMaps(modules: ContentModule[]) {
  const lessonSlugByDbId = new Map<string, string>();
  const exerciseSlugByDbId = new Map<string, string>();

  for (const mod of modules) {
    for (const lesson of mod.lessons) {
      if (lesson.dbId) {
        lessonSlugByDbId.set(lesson.dbId, lesson.id);
      }
      for (const ex of lesson.exercises) {
        if (ex.dbId) {
          exerciseSlugByDbId.set(ex.dbId, ex.id);
        }
      }
    }
  }

  return { lessonSlugByDbId, exerciseSlugByDbId };
}

export async function fetchRemoteProgress(
  userId: string,
  modules: ContentModule[]
): Promise<RemoteUserProgress> {
  const [profileRes, attemptsRes, completionsRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('display_name, xp_total, streak_count, last_activity_date')
      .eq('id', userId)
      .maybeSingle(),
    supabase
      .from('lesson_attempts')
      .select('lesson_id, score')
      .eq('user_id', userId)
      .eq('status', 'completed'),
    supabase
      .from('exercise_completions')
      .select('exercise_id')
      .eq('user_id', userId),
  ]);

  if (profileRes.error) throw profileRes.error;
  if (attemptsRes.error) throw attemptsRes.error;
  if (completionsRes.error) throw completionsRes.error;

  const { lessonSlugByDbId, exerciseSlugByDbId } = buildSlugLookupMaps(modules);

  const lessonScores: LessonScores = {};
  for (const row of attemptsRes.data ?? []) {
    const slug = lessonSlugByDbId.get(row.lesson_id) ?? row.lesson_id;
    const numericScore = Number(row.score);
    if (!Number.isFinite(numericScore)) continue;
    lessonScores[slug] = Math.max(lessonScores[slug] ?? 0, numericScore);
  }

  const completedSet = new Set<string>();
  for (const row of completionsRes.data ?? []) {
    const slug = exerciseSlugByDbId.get(row.exercise_id) ?? row.exercise_id;
    completedSet.add(slug);
  }

  return {
    userId,
    displayName: profileRes.data?.display_name || 'Estudante',
    xp: profileRes.data?.xp_total ?? 0,
    streak: profileRes.data?.streak_count ?? 0,
    lastActivityDate: profileRes.data?.last_activity_date ?? null,
    lessonScores,
    completedExerciseIds: [...completedSet],
  };
}

export async function submitLessonCompletion(
  payload: CompleteLessonRpcPayload
): Promise<CompleteLessonRpcResult> {
  const { data, error } = await supabase.rpc('complete_lesson', {
    p_attempt_id: payload.attemptId,
    p_lesson_id: payload.lessonDbId,
    p_answers: payload.answers,
  });

  if (error || !data) {
    throw error ?? new Error('Resposta vazia ao registrar conclusão da lição.');
  }

  const rpc = data as {
    lesson_attempt_id: string;
    already_processed?: boolean;
    score: number;
    correct_answers: number;
    total_questions: number;
    xp_earned: number;
    xp_total: number;
    streak_count: number;
    last_activity_date: string | null;
    newly_completed_exercise_ids?: string[];
  };

  return {
    lessonAttemptId: rpc.lesson_attempt_id,
    alreadyProcessed: Boolean(rpc.already_processed),
    score: Number(rpc.score),
    correctAnswers: Number(rpc.correct_answers),
    totalQuestions: Number(rpc.total_questions),
    xpEarned: Number(rpc.xp_earned),
    xpTotal: Number(rpc.xp_total),
    streakCount: Number(rpc.streak_count),
    lastActivityDate: rpc.last_activity_date ?? null,
    newlyCompletedExerciseIds: Array.isArray(rpc.newly_completed_exercise_ids)
      ? rpc.newly_completed_exercise_ids
      : [],
  };
}

export function isRecoverableSyncError(err: unknown): boolean {
  const message =
    err instanceof Error
      ? err.message.toLowerCase()
      : typeof err === 'object' &&
          err !== null &&
          'message' in err &&
          typeof (err as { message: unknown }).message === 'string'
        ? (err as { message: string }).message.toLowerCase()
        : '';

  return (
    message.includes('network') ||
    message.includes('fetch') ||
    message.includes('timeout') ||
    message.includes('connection') ||
    message.includes('offline') ||
    message.includes('failed to fetch')
  );
}
