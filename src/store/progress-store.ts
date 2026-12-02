// Progresso do aluno, separado do conteúdo e isolado por usuário autenticado.
// Cada conta possui seu próprio namespace no AsyncStorage (educode-progress:<userId>),
// evitando vazamento ou herança de dados entre sessões no mesmo aparelho sem
// apagar o progresso salvo de cada usuário ao fazer logout.

import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

import {
  ExerciseType,
  findLesson as findStaticLesson,
  modules as staticModules,
} from "@/content";
import { levelFromXp } from "@/features/gamification/level";
import {
  nextStreak,
  toDateKey,
  visibleStreak,
} from "@/features/gamification/streak";
import { xpForCorrectAnswer } from "@/features/gamification/xp";
import { LessonScores, unlockedModuleIds } from "@/features/trail/unlock";
import { findLessonInModules, useContentStore } from "@/store/content-store";

const STORAGE_KEY_PREFIX = "educode-progress:";
const STORAGE_VERSION = 1;

export interface ExerciseResult {
  exerciseId: string;
  type: ExerciseType;
  correct: boolean;
  /** Resposta do aluno em texto, usada na revisão de respostas */
  answerText: string;
  /** Resposta correta em texto (revelada pelo servidor após confirmação) */
  correctAnswerText?: string;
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

interface PersistedProgress {
  displayName: string;
  xp: number;
  streak: number;
  lastActivityDate: string | null;
  /** Exercícios já acertados ao menos uma vez */
  completedExerciseIds: string[];
  /** Melhor percentual de acerto por lição */
  lessonScores: LessonScores;
}

interface StoredEnvelope {
  version: number;
  state: Partial<PersistedProgress>;
}

interface ProgressState extends PersistedProgress {
  /** Identificador do usuário dono do estado carregado em memória */
  activeUserId: string | null;
  /** Indica se a leitura do AsyncStorage para o usuário atual já concluiu */
  isHydrated: boolean;
  /** Última lição concluída nesta sessão (não é salvo no aparelho) */
  lastOutcome: LessonOutcome | null;

  /**
   * Alterna o contexto de armazenamento para o usuário autenticado (ou limpa
   * apenas a memória quando `userId` é `null` no logout, preservando o disco).
   */
  switchUser: (userId: string | null) => Promise<void>;
  completeLesson: (
    lessonId: string,
    results: ExerciseResult[],
  ) => LessonOutcome;
  syncFromProfile: (profile: {
    id: string;
    display_name: string;
    xp_total?: number;
    streak_count?: number;
    last_activity_date?: string | null;
  }) => void;
  resetProgress: () => void;
}

const initialProgress: PersistedProgress = {
  displayName: "Estudante",
  xp: 0,
  streak: 0,
  lastActivityDate: null,
  completedExerciseIds: [],
  lessonScores: {},
};

function storageKeyForUser(userId: string): string {
  return `${STORAGE_KEY_PREFIX}${userId}`;
}

function extractPersistedProgress(state: ProgressState): PersistedProgress {
  return {
    displayName: state.displayName,
    xp: state.xp,
    streak: state.streak,
    lastActivityDate: state.lastActivityDate,
    completedExerciseIds: state.completedExerciseIds,
    lessonScores: state.lessonScores,
  };
}

function sanitizeLessonScores(value: unknown): LessonScores {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }
  const clean: LessonScores = {};
  for (const [key, score] of Object.entries(value as Record<string, unknown>)) {
    if (typeof score === "number" && Number.isFinite(score) && score >= 0) {
      clean[key] = score;
    }
  }
  return clean;
}

function parseStoredProgress(raw: string | null): PersistedProgress {
  if (!raw) return { ...initialProgress };

  try {
    const parsed = JSON.parse(raw) as StoredEnvelope | Partial<PersistedProgress>;
    const candidate =
      parsed && typeof parsed === "object" && "state" in parsed && parsed.state
        ? parsed.state
        : (parsed as Partial<PersistedProgress>);

    return {
      displayName:
        typeof candidate.displayName === "string" && candidate.displayName.trim()
          ? candidate.displayName
          : initialProgress.displayName,
      xp:
        typeof candidate.xp === "number" &&
        Number.isFinite(candidate.xp) &&
        candidate.xp >= 0
          ? candidate.xp
          : initialProgress.xp,
      streak:
        typeof candidate.streak === "number" &&
        Number.isFinite(candidate.streak) &&
        candidate.streak >= 0
          ? candidate.streak
          : initialProgress.streak,
      lastActivityDate:
        typeof candidate.lastActivityDate === "string"
          ? candidate.lastActivityDate
          : null,
      completedExerciseIds: Array.isArray(candidate.completedExerciseIds)
        ? candidate.completedExerciseIds.filter(
            (id): id is string => typeof id === "string",
          )
        : [],
      lessonScores: sanitizeLessonScores(candidate.lessonScores),
    };
  } catch {
    return { ...initialProgress };
  }
}

async function saveProgressForUser(
  userId: string,
  progress: PersistedProgress,
): Promise<void> {
  try {
    const payload: StoredEnvelope = {
      version: STORAGE_VERSION,
      state: progress,
    };
    await AsyncStorage.setItem(
      storageKeyForUser(userId),
      JSON.stringify(payload),
    );
  } catch (err) {
    console.warn("Falha ao persistir progresso local:", err);
  }
}

let inFlightHydration: { userId: string; promise: Promise<void> } | null = null;

export const useProgressStore = create<ProgressState>()((set, get) => ({
  activeUserId: null,
  isHydrated: false,
  ...initialProgress,
  lastOutcome: null,

  switchUser: async (userId) => {
    if (!userId) {
      inFlightHydration = null;
      set({
        activeUserId: null,
        isHydrated: true,
        ...initialProgress,
        lastOutcome: null,
      });
      return;
    }

    const current = get();
    if (current.activeUserId === userId && current.isHydrated) {
      return;
    }

    if (inFlightHydration?.userId === userId) {
      return inFlightHydration.promise;
    }

    // Limpa imediatamente a memória antes de aguardar o disco, garantindo
    // que nenhum dado do usuário anterior fique visível durante a transição.
    set({
      activeUserId: userId,
      isHydrated: false,
      ...initialProgress,
      lastOutcome: null,
    });

    const hydrationTask = (async () => {
      let raw: string | null = null;
      try {
        raw = await AsyncStorage.getItem(storageKeyForUser(userId));
      } catch (err) {
        console.warn("Falha ao carregar progresso local:", err);
      }

      if (get().activeUserId !== userId) {
        return;
      }

      const restored = parseStoredProgress(raw);
      set({
        ...restored,
        activeUserId: userId,
        isHydrated: true,
        lastOutcome: null,
      });
    })().finally(() => {
      if (inFlightHydration?.userId === userId) {
        inFlightHydration = null;
      }
    });

    inFlightHydration = { userId, promise: hydrationTask };
    return hydrationTask;
  },

  completeLesson: (lessonId, results) => {
    const loadedModules = useContentStore.getState().modules;
    const activeModules =
      loadedModules.length > 0 ? loadedModules : staticModules;
    const found =
      findLessonInModules(activeModules, lessonId) ??
      findStaticLesson(lessonId);

    if (!found) {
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

    const before = unlockedModuleIds(activeModules, state.lessonScores);
    const after = unlockedModuleIds(activeModules, lessonScores);
    const unlockedModuleId = after.find((id) => !before.includes(id));

    const xp = state.xp + xpGained;
    const streak = nextStreak(state.streak, state.lastActivityDate);
    const lastActivityDate = toDateKey(new Date());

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

    const completedExerciseIds = [...completed];

    set({
      xp,
      streak,
      lastActivityDate,
      completedExerciseIds,
      lessonScores,
      lastOutcome: outcome,
    });

    if (state.activeUserId && state.isHydrated) {
      void saveProgressForUser(state.activeUserId, {
        displayName: state.displayName,
        xp,
        streak,
        lastActivityDate,
        completedExerciseIds,
        lessonScores,
      });
    }

    return outcome;
  },

  syncFromProfile: (profile) => {
    const state = get();
    if (
      !state.activeUserId ||
      state.activeUserId !== profile.id ||
      !state.isHydrated
    ) {
      return;
    }

    const displayName = profile.display_name || state.displayName;
    const xp =
      typeof profile.xp_total === "number" && profile.xp_total > state.xp
        ? profile.xp_total
        : state.xp;
    const streak =
      typeof profile.streak_count === "number" &&
      profile.streak_count > state.streak
        ? profile.streak_count
        : state.streak;
    const lastActivityDate =
      profile.last_activity_date &&
      (!state.lastActivityDate ||
        profile.last_activity_date > state.lastActivityDate)
        ? profile.last_activity_date
        : state.lastActivityDate;

    set({
      displayName,
      xp,
      streak,
      lastActivityDate,
    });

    void saveProgressForUser(state.activeUserId, {
      ...extractPersistedProgress(state),
      displayName,
      xp,
      streak,
      lastActivityDate,
    });
  },

  resetProgress: () => {
    const { activeUserId, isHydrated, displayName } = get();
    // Preserva o nome exibido do usuário logado ao zerar XP, ofensiva e lições
    const resetState: PersistedProgress = {
      ...initialProgress,
      displayName: activeUserId ? displayName : initialProgress.displayName,
    };

    set({
      ...resetState,
      lastOutcome: null,
    });

    if (activeUserId && isHydrated) {
      void saveProgressForUser(activeUserId, resetState);
    }
  },
}));
