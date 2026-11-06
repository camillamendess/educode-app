import { Exercise } from "@/content";

import { Answer } from "./answer";
import { DragBlocks } from "./drag-blocks";
import { FillBlank } from "./fill-blank";
import { MultipleChoice } from "./multiple-choice";

interface Props {
  exercise: Exercise;
  answer: Answer;
  onChange: (answer: Answer) => void;
  checked: boolean;
  onDraggingChange?: (dragging: boolean) => void;
}

/** Escolhe o componente pelo campo `type` do exercício */
export function ExerciseView({
  exercise,
  answer,
  onChange,
  checked,
  onDraggingChange,
}: Props) {
  if (exercise.type === "multiple_choice" && answer.type === "multiple_choice") {
    return (
      <MultipleChoice
        exercise={exercise}
        choice={answer.choice}
        order={answer.order}
        checked={checked}
        onChange={(choice) => onChange({ ...answer, choice })}
      />
    );
  }
  if (exercise.type === "fill_blank" && answer.type === "fill_blank") {
    return (
      <FillBlank
        exercise={exercise}
        filled={answer.filled}
        checked={checked}
        onChange={(filled) => onChange({ type: "fill_blank", filled })}
      />
    );
  }
  if (exercise.type === "drag_blocks" && answer.type === "drag_blocks") {
    return (
      <DragBlocks
        exercise={exercise}
        slots={answer.slots}
        checked={checked}
        onChange={(slots) => onChange({ type: "drag_blocks", slots })}
        onDraggingChange={onDraggingChange}
      />
    );
  }
  return null;
}
