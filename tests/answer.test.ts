import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type {
  DragBlocksExercise,
  FillBlankExercise,
  MultipleChoiceExercise,
} from "@/content";
import {
  Answer,
  answerToText,
  correctAnswerText,
  correctAnswerToText,
  countBlanks,
  emptyAnswer,
  footerHint,
  isAnswerComplete,
  isAnswerCorrect,
  letter,
  shuffledIndices,
} from "@/features/exercises/answer";

const mc: MultipleChoiceExercise = {
  id: "t-mc",
  type: "multiple_choice",
  prompt: "Qual comando mostra uma mensagem?",
  options: ["alert", "console.log", "print", "echo"],
  answer: 1,
  explanation: "console.log mostra no console.",
};

const fill: FillBlankExercise = {
  id: "t-fill",
  type: "fill_blank",
  prompt: "Complete.",
  code: "console.log(___Olá___);",
  options: ['"', '"', "Olá"],
  answers: [0, 1],
  explanation: "A mensagem vai entre aspas.",
};

const drag: DragBlocksExercise = {
  id: "t-drag",
  type: "drag_blocks",
  prompt: "Ordene.",
  blocks: ['console.log("a");', 'console.log("b");', 'console.log("c");'],
  explanation: "O código roda de cima para baixo.",
};

describe("correção de exercícios", () => {
  it("múltipla escolha: só a alternativa certa é aceita", () => {
    const answer = (choice: number | null): Answer => ({
      type: "multiple_choice",
      choice,
      order: [0, 1, 2, 3],
    });
    assert.equal(isAnswerCorrect(mc, answer(1)), true);
    assert.equal(isAnswerCorrect(mc, answer(0)), false);
    assert.equal(isAnswerCorrect(mc, answer(null)), false);
  });

  it("lacuna: aceita a resposta certa e peças repetidas trocadas", () => {
    assert.equal(
      isAnswerCorrect(fill, { type: "fill_blank", filled: [0, 1] }),
      true,
    );
    // as duas aspas são intercambiáveis
    assert.equal(
      isAnswerCorrect(fill, { type: "fill_blank", filled: [1, 0] }),
      true,
    );
    assert.equal(
      isAnswerCorrect(fill, { type: "fill_blank", filled: [2, 1] }),
      false,
    );
    assert.equal(
      isAnswerCorrect(fill, { type: "fill_blank", filled: [0, null] }),
      false,
    );
  });

  it("drag-and-drop: exige a ordem certa dos blocos", () => {
    assert.equal(
      isAnswerCorrect(drag, { type: "drag_blocks", slots: [0, 1, 2] }),
      true,
    );
    assert.equal(
      isAnswerCorrect(drag, { type: "drag_blocks", slots: [1, 0, 2] }),
      false,
    );
    assert.equal(
      isAnswerCorrect(drag, { type: "drag_blocks", slots: [0, 1, null] }),
      false,
    );
  });

  it("drag-and-drop: blocos de texto igual são intercambiáveis", () => {
    const twin: DragBlocksExercise = { ...drag, blocks: ["x", "x", "y"] };
    assert.equal(
      isAnswerCorrect(twin, { type: "drag_blocks", slots: [1, 0, 2] }),
      true,
    );
  });

  it("resposta de outro tipo nunca é considerada correta", () => {
    assert.equal(
      isAnswerCorrect(mc, { type: "fill_blank", filled: [0] }),
      false,
    );
  });
});

describe("estado da resposta", () => {
  it("conta as lacunas do código", () => {
    assert.equal(countBlanks(fill.code), 2);
    assert.equal(countBlanks("let x = 1;"), 0);
  });

  it("cria a resposta vazia de cada tipo", () => {
    const a = emptyAnswer(mc);
    assert.equal(a.type, "multiple_choice");
    if (a.type === "multiple_choice") {
      assert.equal(a.choice, null);
      assert.deepEqual([...a.order].sort(), [0, 1, 2, 3]);
    }
    assert.deepEqual(emptyAnswer(fill), {
      type: "fill_blank",
      filled: [null, null],
    });
    assert.deepEqual(emptyAnswer(drag), {
      type: "drag_blocks",
      slots: [null, null, null],
    });
  });

  it("só considera completa a resposta sem lacunas vazias", () => {
    assert.equal(isAnswerComplete(emptyAnswer(fill)), false);
    assert.equal(
      isAnswerComplete({ type: "fill_blank", filled: [0, 1] }),
      true,
    );
    assert.equal(
      isAnswerComplete({ type: "drag_blocks", slots: [0, null, 2] }),
      false,
    );
  });

  it("mostra a dica certa acima do botão de confirmar", () => {
    assert.equal(
      footerHint({ type: "multiple_choice", choice: null, order: [0, 1] }),
      "Escolha uma alternativa para continuar.",
    );
    assert.equal(
      footerHint({ type: "multiple_choice", choice: 0, order: [2, 0, 1, 3] }),
      "Alternativa B selecionada. Tudo pronto?",
    );
    assert.equal(
      footerHint({ type: "fill_blank", filled: [0, null] }),
      "Falta preencher 1 lacuna para confirmar.",
    );
    assert.equal(
      footerHint({ type: "fill_blank", filled: [null, null] }),
      "Faltam preencher 2 lacunas para confirmar.",
    );
    assert.equal(
      footerHint({ type: "fill_blank", filled: [0, 1] }),
      "Lacunas preenchidas. Tudo pronto?",
    );
    assert.equal(
      footerHint({ type: "drag_blocks", slots: [null, null, null] }),
      "Encaixe os 3 blocos para confirmar.",
    );
    assert.equal(
      footerHint({ type: "drag_blocks", slots: [0, 1, 2] }),
      "3 blocos encaixados. Tudo pronto para conferir?",
    );
  });

  it("numera as alternativas com letras", () => {
    assert.equal(letter(0), "A");
    assert.equal(letter(3), "D");
  });
});

describe("embaralhamento", () => {
  it("devolve sempre uma permutação de 0..n-1", () => {
    for (let n = 0; n <= 6; n++) {
      const order = shuffledIndices(n);
      assert.deepEqual(
        [...order].sort((a, b) => a - b),
        Array.from({ length: n }, (_, i) => i),
      );
    }
  });

  it("por padrão nunca devolve a ordem original (n >= 2)", () => {
    for (let n = 2; n <= 6; n++) {
      for (let run = 0; run < 300; run++) {
        const order = shuffledIndices(n);
        assert.ok(
          order.some((v, i) => v !== i),
          `ordem original devolvida para n=${n}`,
        );
      }
    }
  });
});

describe("textos de feedback e revisão", () => {
  it("diz qual é a alternativa correta na posição em que ela apareceu", () => {
    const answer: Answer = {
      type: "multiple_choice",
      choice: 0,
      order: [2, 1, 0, 3],
    };
    assert.equal(
      correctAnswerText(mc, answer),
      "A correta é B · console.log.",
    );
  });

  it("monta o texto da resposta do aluno, deixando lacunas vazias como ___", () => {
    assert.equal(
      answerToText(fill, { type: "fill_blank", filled: [0, null] }),
      'console.log("Olá___);',
    );
  });

  it("monta o texto da resposta certa", () => {
    assert.equal(correctAnswerToText(mc), "console.log");
    assert.equal(correctAnswerToText(fill), 'console.log("Olá");');
    assert.equal(correctAnswerToText(drag), drag.blocks.join("\n"));
  });
});
