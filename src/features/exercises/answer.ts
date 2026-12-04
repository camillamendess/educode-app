// Estado da resposta e correção local de cada tipo de exercício.
// A correção roda no aparelho para o feedback ser instantâneo.

import { BLANK, Exercise, ExerciseType } from "@/content";

export type Answer =
  | {
      type: "multiple_choice";
      /** Índice da alternativa escolhida (em options) */
      choice: number | null;
      /**
       * Ordem de exibição das alternativas, sorteada a cada tentativa.
       * No conteúdo a correta pode estar sempre na mesma posição; na tela não.
       */
      order: number[];
    }
  /** Índice da peça (em options) colocada em cada lacuna */
  | { type: "fill_blank"; filled: (number | null)[] }
  /** Índice do bloco (em blocks) encaixado em cada linha */
  | { type: "drag_blocks"; slots: (number | null)[] };

export const EXERCISE_TYPE_LABEL: Record<ExerciseType, string> = {
  multiple_choice: "Múltipla escolha",
  fill_blank: "Preenchimento de lacuna",
  drag_blocks: "Drag-and-drop",
};

export const CONFIRM_LABEL: Record<ExerciseType, string> = {
  multiple_choice: "Confirmar resposta",
  fill_blank: "Confirmar resposta",
  drag_blocks: "Confirmar ordem",
};

export const letter = (index: number) => String.fromCharCode(65 + index);

export function countBlanks(code: string): number {
  return code.split(BLANK).length - 1;
}

export function emptyAnswer(exercise: Exercise): Answer {
  switch (exercise.type) {
    case "multiple_choice":
      return {
        type: "multiple_choice",
        choice: null,
        order: shuffledIndices(exercise.options.length, { allowSameOrder: true }),
      };
    case "fill_blank":
      return {
        type: "fill_blank",
        filled: Array(countBlanks(exercise.code)).fill(null),
      };
    case "drag_blocks":
      return {
        type: "drag_blocks",
        slots: Array(exercise.blocks.length).fill(null),
      };
  }
}

function missingCount(answer: Answer): number {
  switch (answer.type) {
    case "multiple_choice":
      return answer.choice === null ? 1 : 0;
    case "fill_blank":
      return answer.filled.filter((f) => f === null).length;
    case "drag_blocks":
      return answer.slots.filter((s) => s === null).length;
  }
}

export function isAnswerComplete(answer: Answer): boolean {
  return missingCount(answer) === 0;
}

export function isAnswerCorrect(exercise: Exercise, answer: Answer): boolean {
  if (exercise.type === "multiple_choice" && answer.type === "multiple_choice") {
    return exercise.answer !== undefined && answer.choice === exercise.answer;
  }
  if (exercise.type === "fill_blank" && answer.type === "fill_blank") {
    if (!exercise.answers) return false;
    return exercise.answers.every((expected, i) => {
      const got = answer.filled[i];
      return got != null && exercise.options[got] === exercise.options[expected];
    });
  }
  if (exercise.type === "drag_blocks" && answer.type === "drag_blocks") {
    const target = exercise.orderedBlocks ?? exercise.blocks;
    return target.every((expected, i) => {
      const got = answer.slots[i];
      return got != null && exercise.blocks[got] === expected;
    });
  }
  return false;
}

/** Texto de apoio acima do botão de confirmar */
export function footerHint(answer: Answer): string {
  const missing = missingCount(answer);
  switch (answer.type) {
    case "multiple_choice":
      return answer.choice === null
        ? "Escolha uma alternativa para continuar."
        : `Alternativa ${letter(answer.order.indexOf(answer.choice))} selecionada. Tudo pronto?`;
    case "fill_blank":
      if (missing === 0) return "Lacunas preenchidas. Tudo pronto?";
      return missing === 1
        ? "Falta preencher 1 lacuna para confirmar."
        : `Faltam preencher ${missing} lacunas para confirmar.`;
    case "drag_blocks": {
      const total = answer.slots.length;
      return missing === 0
        ? `${total} blocos encaixados. Tudo pronto para conferir?`
        : `Encaixe os ${total} blocos para confirmar.`;
    }
  }
}

/** Frase que mostra a resposta certa no feedback de erro */
export function correctAnswerText(exercise: Exercise, answer: Answer): string {
  switch (exercise.type) {
    case "multiple_choice": {
      if (exercise.answer === undefined) return "";
      const position =
        answer.type === "multiple_choice"
          ? answer.order.indexOf(exercise.answer)
          : exercise.answer;
      return `A correta é ${letter(position)} · ${exercise.options[exercise.answer]}.`;
    }
    case "fill_blank":
      if (!exercise.answers) return "";
      return `Resposta certa: ${exercise.answers
        .map((i) => exercise.options[i])
        .join("  ")}.`;
    case "drag_blocks":
      return "A ordem certa é esta:";
  }
}

/**
 * Embaralha os índices 0..n-1. Por padrão nunca devolve a ordem original
 * (importante no drag-and-drop, senão o exercício já viria resolvido).
 */
export function shuffledIndices(
  n: number,
  { allowSameOrder = false }: { allowSameOrder?: boolean } = {},
): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  if (n < 2) return order;
  do {
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  } while (!allowSameOrder && order.every((v, i) => v === i));
  return order;
}

/** Código com as lacunas trocadas pelas peças (as vazias ficam como ___) */
function fillCode(code: string, pieces: (string | null)[]): string {
  let i = 0;
  return code.replace(/___/g, () => pieces[i++] ?? BLANK);
}

/** Resposta do aluno em texto, para a revisão */
export function answerToText(exercise: Exercise, answer: Answer): string {
  if (exercise.type === "multiple_choice" && answer.type === "multiple_choice") {
    return answer.choice === null ? "" : exercise.options[answer.choice];
  }
  if (exercise.type === "fill_blank" && answer.type === "fill_blank") {
    return fillCode(
      exercise.code,
      answer.filled.map((f) => (f === null ? null : exercise.options[f])),
    );
  }
  if (exercise.type === "drag_blocks" && answer.type === "drag_blocks") {
    return answer.slots
      .map((s) => (s === null ? "" : exercise.blocks[s]))
      .join("\n");
  }
  return "";
}

/** Resposta certa em texto, para a revisão */
export function correctAnswerToText(exercise: Exercise): string {
  switch (exercise.type) {
    case "multiple_choice":
      return exercise.answer !== undefined
        ? (exercise.options[exercise.answer] ?? "")
        : "";
    case "fill_blank":
      return fillCode(
        exercise.code,
        (exercise.answers ?? []).map((i) => exercise.options[i]),
      );
    case "drag_blocks":
      return (exercise.orderedBlocks ?? exercise.blocks).join("\n");
  }
}
