import { ContentModule } from "@/content";

/** Média mínima de acerto no módulo anterior para liberar o próximo */
export const UNLOCK_MIN_SCORE = 70;

/** Melhor percentual de acerto por lição (id da lição → 0 a 100) */
export type LessonScores = Record<string, number>;

/** Média dos melhores percentuais, ou null se alguma lição não foi feita */
export function moduleAverage(
  module: ContentModule,
  scores: LessonScores,
): number | null {
  let sum = 0;
  for (const lesson of module.lessons) {
    const score = scores[lesson.id];
    if (score === undefined) return null;
    sum += score;
  }
  return Math.round(sum / module.lessons.length);
}

/**
 * Um módulo está liberado quando é o primeiro da trilha ou quando todas as
 * lições do módulo anterior foram feitas com média de acerto >= 70%.
 */
export function isModuleUnlocked(
  modules: ContentModule[],
  index: number,
  scores: LessonScores,
): boolean {
  if (index === 0) return true;
  if (!isModuleUnlocked(modules, index - 1, scores)) return false;
  const avg = moduleAverage(modules[index - 1], scores);
  return avg !== null && avg >= UNLOCK_MIN_SCORE;
}

export function unlockedModuleIds(
  modules: ContentModule[],
  scores: LessonScores,
): string[] {
  return modules
    .filter((_, index) => isModuleUnlocked(modules, index, scores))
    .map((m) => m.id);
}
