import { modulo1 } from "./modulo-1";
import { modulo2 } from "./modulo-2";
import { ContentModule, Lesson } from "./types";

export * from "./types";

/** Todos os módulos, ordenados pela trilha */
export const modules: ContentModule[] = [modulo1, modulo2].sort(
  (a, b) => a.order - b.order,
);

export interface LessonLocation {
  module: ContentModule;
  moduleIndex: number;
  lesson: Lesson;
  lessonIndex: number;
}

/** Encontra uma lição pelo id, junto com o módulo a que pertence */
export function findLesson(lessonId: string): LessonLocation | undefined {
  for (let moduleIndex = 0; moduleIndex < modules.length; moduleIndex++) {
    const module = modules[moduleIndex];
    const lessonIndex = module.lessons.findIndex((l) => l.id === lessonId);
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
