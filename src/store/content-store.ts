import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import { ContentModule, LessonLocation } from '@/content';
import {
  fetchContentCatalog,
  getContentErrorMessage,
} from '@/services/content/contentService';

const CONTENT_CACHE_KEY = 'educode-content-cache:v1';

interface CachedCatalogEnvelope {
  version: 1;
  savedAt: number;
  modules: ContentModule[];
}

interface ContentState {
  modules: ContentModule[];
  loading: boolean;
  error: string | null;
  hasLoaded: boolean;

  loadCatalog: (options?: { force?: boolean }) => Promise<ContentModule[]>;
  clearCatalogMemory: () => void;
}

export function findLessonInModules(
  modules: ContentModule[],
  lessonId?: string
): LessonLocation | undefined {
  if (!lessonId) return undefined;
  for (let moduleIndex = 0; moduleIndex < modules.length; moduleIndex++) {
    const module = modules[moduleIndex];
    const lessonIndex = module.lessons.findIndex(
      (l) => l.id === lessonId || l.dbId === lessonId
    );
    if (lessonIndex >= 0) {
      return {
        module,
        moduleIndex,
        lesson: module.lessons[lessonIndex],
        lessonIndex,
      };
    }
  }
  return undefined;
}

async function readCachedModules(): Promise<ContentModule[] | null> {
  try {
    const raw = await AsyncStorage.getItem(CONTENT_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedCatalogEnvelope>;
    if (
      parsed &&
      parsed.version === 1 &&
      Array.isArray(parsed.modules) &&
      parsed.modules.length > 0
    ) {
      return parsed.modules;
    }
    return null;
  } catch {
    return null;
  }
}

async function writeCachedModules(modules: ContentModule[]): Promise<void> {
  try {
    const payload: CachedCatalogEnvelope = {
      version: 1,
      savedAt: Date.now(),
      modules,
    };
    await AsyncStorage.setItem(CONTENT_CACHE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn('Falha ao salvar cache de conteúdo:', err);
  }
}

let inFlightCatalogPromise: Promise<ContentModule[]> | null = null;

export const useContentStore = create<ContentState>()((set, get) => ({
  modules: [],
  loading: false,
  error: null,
  hasLoaded: false,

  loadCatalog: async (options) => {
    const force = options?.force === true;
    const state = get();

    if (!force && state.hasLoaded && state.modules.length > 0) {
      return state.modules;
    }

    if (inFlightCatalogPromise) {
      return inFlightCatalogPromise;
    }

    const task = (async () => {
      // Hidrata rapidamente do cache público (sem gabaritos) se ainda não há módulos em memória
      if (!force && get().modules.length === 0) {
        const cached = await readCachedModules();
        if (cached && cached.length > 0) {
          set({
            modules: cached,
            hasLoaded: true,
            loading: false,
            error: null,
          });
        }
      }

      if (get().modules.length === 0 || force) {
        set({ loading: true, error: null });
      }

      try {
        const remoteModules = await fetchContentCatalog();
        set({
          modules: remoteModules,
          hasLoaded: true,
          loading: false,
          error: null,
        });
        if (remoteModules.length > 0) {
          void writeCachedModules(remoteModules);
        }
        return remoteModules;
      } catch (err) {
        const currentModules = get().modules;
        const message = getContentErrorMessage(err);

        // Se já havia cache válido carregado, preserva a navegação sem bloquear a tela
        if (currentModules.length > 0 && !force) {
          set({ loading: false, hasLoaded: true, error: null });
          return currentModules;
        }

        set({
          loading: false,
          hasLoaded: currentModules.length > 0,
          error: message,
        });
        return currentModules;
      }
    })().finally(() => {
      inFlightCatalogPromise = null;
    });

    inFlightCatalogPromise = task;
    return task;
  },

  clearCatalogMemory: () => {
    inFlightCatalogPromise = null;
    set({
      modules: [],
      loading: false,
      error: null,
      hasLoaded: false,
    });
  },
}));
