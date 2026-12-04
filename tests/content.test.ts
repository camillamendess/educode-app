import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { modules } from "@/content";
import { countBlanks } from "@/features/exercises/answer";

const lessons = modules.flatMap((m) => m.lessons);
const exercises = lessons.flatMap((l) => l.exercises);

describe("conteúdo da trilha", () => {
  it("tem 2 módulos, 9 lições e 45 exercícios", () => {
    assert.equal(modules.length, 2);
    assert.equal(lessons.length, 9);
    assert.equal(exercises.length, 45);
  });

  it("cada lição tem 5 exercícios na ordem reconhecer → completar → montar", () => {
    for (const lesson of lessons) {
      assert.deepEqual(
        lesson.exercises.map((e) => e.type),
        [
          "multiple_choice",
          "multiple_choice",
          "fill_blank",
          "fill_blank",
          "drag_blocks",
        ],
        `ordem dos tipos na lição ${lesson.id}`,
      );
    }
  });

  it("os ids de módulos, lições e exercícios são únicos", () => {
    for (const ids of [
      modules.map((m) => m.id),
      lessons.map((l) => l.id),
      exercises.map((e) => e.id),
    ]) {
      assert.equal(new Set(ids).size, ids.length);
    }
  });

  it("toda lição tem título, objetivo e tempo estimado de 3 a 5 minutos", () => {
    for (const lesson of lessons) {
      assert.ok(lesson.title.trim(), `título da lição ${lesson.id}`);
      assert.ok(lesson.objective.trim(), `objetivo da lição ${lesson.id}`);
      assert.ok(
        lesson.estimatedMinutes >= 3 && lesson.estimatedMinutes <= 5,
        `tempo da lição ${lesson.id}`,
      );
    }
  });

  it("todo exercício tem enunciado e explicação", () => {
    for (const e of exercises) {
      assert.ok(e.prompt.trim(), `enunciado de ${e.id}`);
      assert.ok(e.explanation.trim(), `explicação de ${e.id}`);
    }
  });

  it("múltipla escolha: o índice da resposta existe nas alternativas", () => {
    for (const e of exercises) {
      if (e.type !== "multiple_choice") continue;
      assert.ok(e.options.length >= 2, `alternativas de ${e.id}`);
      assert.ok(
        Number.isInteger(e.answer) && e.answer >= 0 && e.answer < e.options.length,
        `resposta de ${e.id}`,
      );
    }
  });

  it("lacuna: há uma resposta válida para cada lacuna do código", () => {
    for (const e of exercises) {
      if (e.type !== "fill_blank") continue;
      assert.equal(e.answers.length, countBlanks(e.code), `lacunas de ${e.id}`);
      assert.ok(e.options.length >= e.answers.length, `peças de ${e.id}`);
      for (const i of e.answers) {
        assert.ok(i >= 0 && i < e.options.length, `índice em ${e.id}`);
      }
      assert.equal(
        new Set(e.answers).size,
        e.answers.length,
        `peça reaproveitada em ${e.id}`,
      );
    }
  });

  it("drag-and-drop: há pelo menos 2 blocos para ordenar", () => {
    for (const e of exercises) {
      if (e.type !== "drag_blocks") continue;
      assert.ok(e.blocks.length >= 2, `blocos de ${e.id}`);
    }
  });
});
