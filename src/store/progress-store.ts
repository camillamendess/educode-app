// Progresso do aluno, separado do conteúdo.
// Por enquanto fica salvo no aparelho (AsyncStorage). Na integração com o
// Supabase, completeLesson passa a chamar a RPC complete_lesson e este store
// vira um cache local do que o servidor confirmou.

import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { ExerciseType, findLesson, modules } from "@/content";
import { levelFromXp } from "@/features/gamification/level";
import { nextStreak, toDateKey } from "@/features/gamification/streak";
import { xpForCorrectAnswer } from "@/features/gamification/xp";
import { LessonScores, unlockedModuleIds } from "@/features/trail/unlock";

export interface ExerciseResult {
  exerciseId: string;
  type: ExerciseType;
  correct: boolean;
}

export interface LessonOutcome {
  lessonId: string;
  score: number;
  correctCount: number;
  total: number;
  xpGained: number;
  previousLevel: number;
  level: number;
  /** Módulo liberado por esta lição, se houver */
  unlockedModuleId?: string;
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

  completeLesson: (
    lessonId: string,
    results: ExerciseResult[],
  ) => LessonOutcome;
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

        set({
          xp,
          streak: nextStreak(state.streak, state.lastActivityDate),
          lastActivityDate: toDateKey(new Date()),
          completedExerciseIds: [...completed],
          lessonScores,
        });

        return {
          lessonId,
          score,
          correctCount,
          total,
          xpGained,
          previousLevel: levelFromXp(state.xp),
          level: levelFromXp(xp),
          unlockedModuleId,
        };
      },

      resetProgress: () => set(initialProgress),
    }),
    {
      name: "educode-progress",
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
