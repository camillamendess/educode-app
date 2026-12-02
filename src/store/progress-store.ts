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
import {
  isRecoverableSyncError,
  RemoteUserProgress,
  submitLessonCompletion,
  SubmittedExerciseAnswer,
} from "@/services/progress/progressService";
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
  /** Payload estruturado da 1ª tentativa para envio seguro à RPC complete_lesson */
  submittedAnswer?: Record<string, unknown>;
}

export interface PendingLessonSync {
  attemptId: string;
  lessonId: string;
  lessonDbId: string;
  answers: SubmittedExerciseAnswer[];
  createdAt: number;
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
  /** Conclusões de lição aguardando sincronização com o Supabase (offline/retry) */
  pendingSyncs: PendingLessonSync[];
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
  flushPendingSyncs: () => Promise<void>;
  hydrateFromRemote: (remote: RemoteUserProgress) => void;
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
  pendingSyncs: [],
};

function generateUuidV4(): string {
  const cryptoObj = globalThis.crypto as { randomUUID?: () => string } | undefined;
  if (typeof cryptoObj?.randomUUID === "function") {
    return cryptoObj.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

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
    pendingSyncs: state.pendingSyncs,
  };
}

function sanitizePendingSyncs(value: unknown): PendingLessonSync[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is PendingLessonSync => {
    if (!item || typeof item !== "object") return false;
    const candidate = item as Partial<PendingLessonSync>;
    return (
      typeof candidate.attemptId === "string" &&
      typeof candidate.lessonId === "string" &&
      typeof candidate.lessonDbId === "string" &&
      Array.isArray(candidate.answers) &&
      typeof candidate.createdAt === "number"
    );
  });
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
      pendingSyncs: sanitizePendingSyncs(candidate.pendingSyncs),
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
let inFlightSync: { userId: string; promise: Promise<void> } | null = null;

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
    let pendingSyncs = state.pendingSyncs;

    if (found.lesson.dbId && state.activeUserId) {
      const exerciseDbIdBySlug = new Map<string, string>();
      for (const ex of found.lesson.exercises) {
        if (ex.dbId) exerciseDbIdBySlug.set(ex.id, ex.dbId);
      }

      const answers: SubmittedExerciseAnswer[] = results
        .map((r) => {
          const exDbId = exerciseDbIdBySlug.get(r.exerciseId);
          if (!exDbId || !r.submittedAnswer) return null;
          return {
            exercise_id: exDbId,
            submitted: r.submittedAnswer,
          };
        })
        .filter((a): a is SubmittedExerciseAnswer => a !== null);

      if (answers.length === results.length && results.length > 0) {
        pendingSyncs = [
          ...state.pendingSyncs,
          {
            attemptId: generateUuidV4(),
            lessonId,
            lessonDbId: found.lesson.dbId,
            answers,
            createdAt: Date.now(),
          },
        ];
      }
    }

    set({
      xp,
      streak,
      lastActivityDate,
      completedExerciseIds,
      lessonScores,
      pendingSyncs,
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
        pendingSyncs,
      });

      if (pendingSyncs.length > 0) {
        void get().flushPendingSyncs();
      }
    }

    return outcome;
  },

  flushPendingSyncs: async () => {
    const initial = get();
    const targetUserId = initial.activeUserId;
    if (!targetUserId || !initial.isHydrated || initial.pendingSyncs.length === 0) {
      return;
    }

    if (inFlightSync?.userId === targetUserId) {
      return inFlightSync.promise;
    }

    const syncTask = (async () => {
      while (true) {
        const current = get();
        if (
          current.activeUserId !== targetUserId ||
          !current.isHydrated ||
          current.pendingSyncs.length === 0
        ) {
          break;
        }

        const item = current.pendingSyncs[0];
        try {
          const res = await submitLessonCompletion({
            attemptId: item.attemptId,
            lessonDbId: item.lessonDbId,
            answers: item.answers,
          });

          const latest = get();
          if (latest.activeUserId !== targetUserId) break;

          const remaining = latest.pendingSyncs.filter(
            (p) => p.attemptId !== item.attemptId,
          );

          // Reconcilia XP e streak com os valores confirmados pelo servidor
          // quando não restam itens locais pendentes na fila.
          const nextXp = remaining.length === 0 ? res.xpTotal : latest.xp;
          const nextStreakVal =
            remaining.length === 0 ? res.streakCount : latest.streak;
          const nextDate =
            remaining.length === 0
              ? (res.lastActivityDate ?? latest.lastActivityDate)
              : latest.lastActivityDate;

          set({
            pendingSyncs: remaining,
            xp: nextXp,
            streak: nextStreakVal,
            lastActivityDate: nextDate,
          });

          await saveProgressForUser(targetUserId, {
            ...extractPersistedProgress(get()),
            pendingSyncs: remaining,
            xp: nextXp,
            streak: nextStreakVal,
            lastActivityDate: nextDate,
          });
        } catch (err) {
          if (isRecoverableSyncError(err)) {
            // Sem conexão no momento: mantém o item na fila para tentar depois
            break;
          }

          console.warn("Erro definitivo ao sincronizar lição:", err);
          const latest = get();
          if (latest.activeUserId !== targetUserId) break;

          const remaining = latest.pendingSyncs.filter(
            (p) => p.attemptId !== item.attemptId,
          );
          set({ pendingSyncs: remaining });
          await saveProgressForUser(targetUserId, {
            ...extractPersistedProgress(get()),
            pendingSyncs: remaining,
          });
        }
      }
    })().finally(() => {
      if (inFlightSync?.userId === targetUserId) {
        inFlightSync = null;
      }
    });

    inFlightSync = { userId: targetUserId, promise: syncTask };
    return syncTask;
  },

  hydrateFromRemote: (remote) => {
    const state = get();
    if (
      !state.activeUserId ||
      state.activeUserId !== remote.userId ||
      !state.isHydrated
    ) {
      return;
    }

    if (state.pendingSyncs.length === 0) {
      const nextState: PersistedProgress = {
        displayName: remote.displayName || state.displayName,
        xp: remote.xp,
        streak: remote.streak,
        lastActivityDate: remote.lastActivityDate,
        completedExerciseIds: remote.completedExerciseIds,
        lessonScores: remote.lessonScores,
        pendingSyncs: [],
      };

      set(nextState);
      void saveProgressForUser(state.activeUserId, nextState);
      return;
    }

    // Se houver lições offline na fila aguardando envio, mescla com o remoto
    // sem perder o progresso local pendente.
    const mergedScores: LessonScores = { ...remote.lessonScores };
    for (const [lessonId, localScore] of Object.entries(state.lessonScores)) {
      mergedScores[lessonId] = Math.max(mergedScores[lessonId] ?? 0, localScore);
    }

    const mergedCompleted = [
      ...new Set([...remote.completedExerciseIds, ...state.completedExerciseIds]),
    ];

    const mergedState: PersistedProgress = {
      displayName: remote.displayName || state.displayName,
      xp: Math.max(state.xp, remote.xp),
      streak: Math.max(state.streak, remote.streak),
      lastActivityDate:
        remote.lastActivityDate &&
        (!state.lastActivityDate ||
          remote.lastActivityDate > state.lastActivityDate)
          ? remote.lastActivityDate
          : state.lastActivityDate,
      completedExerciseIds: mergedCompleted,
      lessonScores: mergedScores,
      pendingSyncs: state.pendingSyncs,
    };

    set(mergedState);
    void saveProgressForUser(state.activeUserId, mergedState);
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
