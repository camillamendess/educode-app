// Progresso do aluno, separado do conteúdo.
// Por enquanto fica salvo no aparelho (AsyncStorage). Na integração com o
// Supabase, completeLesson passa a chamar a RPC complete_lesson e este store
// vira um cache local do que o servidor confirmou.

import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { ExerciseType, findLesson, modules } from "@/content";
import { levelFromXp } from "@/features/gamification/level";
import {
  nextStreak,
  toDateKey,
  visibleStreak,
} from "@/features/gamification/streak";
import { xpForCorrectAnswer } from "@/features/gamification/xp";
import { LessonScores, unlockedModuleIds } from "@/features/trail/unlock";

export interface ExerciseResult {
  exerciseId: string;
  type: ExerciseType;
  correct: boolean;
  /** Resposta do aluno em texto, usada na revisão de respostas */
  answerText: string;
}

export interface LessonOutcome {
  lessonId: string;
  score: number;
  correctCount: number;
  total: number;
  xpGained: number;
  previousXp: number;
  xp: number;
  previousLevel: number;
  level: number;
  previousStreak: number;
  streak: number;
  /** Módulo liberado por esta lição, se houver */
  unlockedModuleId?: string;
  /** Resposta de cada exercício, para a revisão */
  results: ExerciseResult[];
}

interface ProgressState {
  displayName: string;
  xp: number;
  streak: number;
  lastActivityDate: string | null;
  /** Exercícios já acertados ao menos uma vez */
  completedExerciseIds: string[];
  /** Melhor percentual de acerto por lição */
  lessonScores: LessonScores;
  /** Última lição concluída nesta sessão (não é salvo no aparelho) */
  lastOutcome: LessonOutcome | null;

  completeLesson: (
    lessonId: string,
    results: ExerciseResult[],
  ) => LessonOutcome;
  syncFromProfile: (profile: {
    display_name: string;
    xp_total?: number;
    streak_count?: number;
    last_activity_date?: string | null;
  }) => void;
  resetProgress: () => void;
}

const initialProgress = {
  displayName: "Estudante",
  xp: 0,
  streak: 0,
  lastActivityDate: null,
  completedExerciseIds: [],
  lessonScores: {},
} satisfies Partial<ProgressState>;

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      ...initialProgress,
      lastOutcome: null,

      completeLesson: (lessonId, results) => {
        if (!findLesson(lessonId)) {
          throw new Error(`Lição não encontrada: ${lessonId}`);
        }

        const state = get();
        const completed = new Set(state.completedExerciseIds);

        let xpGained = 0;
        let correctCount = 0;
        for (const r of results) {
          if (!r.correct) continue;
          correctCount++;
          xpGained += xpForCorrectAnswer(r.type, completed.has(r.exerciseId));
          completed.add(r.exerciseId);
        }

        const total = results.length;
        const score = total ? Math.round((correctCount / total) * 100) : 0;
        const lessonScores = {
          ...state.lessonScores,
          [lessonId]: Math.max(state.lessonScores[lessonId] ?? 0, score),
        };

        const before = unlockedModuleIds(modules, state.lessonScores);
        const after = unlockedModuleIds(modules, lessonScores);
        const unlockedModuleId = after.find((id) => !before.includes(id));

        const xp = state.xp + xpGained;
        const streak = nextStreak(state.streak, state.lastActivityDate);

        const outcome: LessonOutcome = {
          lessonId,
          score,
          correctCount,
          total,
          xpGained,
          previousXp: state.xp,
          xp,
          previousLevel: levelFromXp(state.xp),
          level: levelFromXp(xp),
          previousStreak: visibleStreak(state.streak, state.lastActivityDate),
          streak,
          unlockedModuleId,
          results,
        };

        set({
          xp,
          streak,
          lastActivityDate: toDateKey(new Date()),
          completedExerciseIds: [...completed],
          lessonScores,
          lastOutcome: outcome,
        });

        return outcome;
      },

      syncFromProfile: (profile) =>
        set((state) => ({
          displayName: profile.display_name || state.displayName,
          xp:
            typeof profile.xp_total === "number" && profile.xp_total > state.xp
              ? profile.xp_total
              : state.xp,
          streak:
            typeof profile.streak_count === "number" &&
            profile.streak_count > state.streak
              ? profile.streak_count
              : state.streak,
          lastActivityDate:
            profile.last_activity_date ?? state.lastActivityDate,
        })),

      resetProgress: () => set({ ...initialProgress, lastOutcome: null }),
    }),
    {
      name: "educode-progress",
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      // lastOutcome serve só para as telas de resultado e revisão
      partialize: ({ lastOutcome: _lastOutcome, ...rest }) => rest,
    },
  ),
);
