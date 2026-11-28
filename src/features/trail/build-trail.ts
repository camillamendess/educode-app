import { ContentModule } from "@/content";
import { ModuleStatus, TrailLesson, TrailModule } from "@/types/trail";

import { isModuleUnlocked, LessonScores, UNLOCK_MIN_SCORE } from "./unlock";

/**
 * Junta conteúdo e progresso para desenhar a Trilha.
 * Dentro de um módulo liberado, as lições são feitas em sequência:
 * as já feitas ficam "done", a primeira não feita fica "current"
 * e as seguintes ficam "locked".
 */
export function buildTrail(
  modules: ContentModule[],
  scores: LessonScores,
): TrailModule[] {
  const trail: TrailModule[] = [];
  modules.forEach((module, index) => {
    const unlocked = isModuleUnlocked(modules, index, scores);

    let currentAssigned = false;
    const lessons: TrailLesson[] = module.lessons.map((lesson) => {
      const base = {
        id: lesson.id,
        title: lesson.title,
        estimatedMinutes: lesson.estimatedMinutes,
      };
      const score = scores[lesson.id];
      if (score !== undefined) return { ...base, status: "done", score };
      if (unlocked && !currentAssigned) {
        currentAssigned = true;
        return { ...base, status: "current" };
      }
      return { ...base, status: "locked" };
    });

    const done = lessons.filter((l) => l.score !== undefined);
    const average = done.length
      ? Math.round(done.reduce((sum, l) => sum + (l.score ?? 0), 0) / done.length)
      : null;

    // "done" exige todas as lições feitas e média suficiente para avançar
    let status: ModuleStatus = "locked";
    if (unlocked) {
      const allDone = done.length === lessons.length;
      status =
        allDone && average !== null && average >= UNLOCK_MIN_SCORE
          ? "done"
          : "in_progress";
    }

    const prev = trail[index - 1];
    trail.push({
      id: module.id,
      order: module.order,
      title: module.title,
      status,
      doneCount: done.length,
      average,
      previousTitle: modules[index - 1]?.title,
      previous: prev && {
        average: prev.average,
        doneCount: prev.doneCount,
        total: prev.lessons.length,
      },
      lessons,
    });
  });
  return trail;
}
