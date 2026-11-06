import { ExerciseType } from "@/content";

/** XP do primeiro acerto, por tipo de exercício */
export const XP_BY_TYPE: Record<ExerciseType, number> = {
  multiple_choice: 10,
  fill_blank: 15,
  drag_blocks: 20,
};

/** XP de reforço ao acertar de novo um exercício já concluído */
export const REVIEW_XP = 2;

export function xpForCorrectAnswer(
  type: ExerciseType,
  alreadyCompleted: boolean,
): number {
  return alreadyCompleted ? REVIEW_XP : XP_BY_TYPE[type];
}
