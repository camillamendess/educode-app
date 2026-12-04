import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { modules } from "@/content";
import {
  isModuleUnlocked,
  LessonScores,
  moduleAverage,
  UNLOCK_MIN_SCORE,
  unlockedModuleIds,
} from "@/features/trail/unlock";

const [m1, m2] = modules;

function scoresFor(module: (typeof modules)[number], values: number[]): LessonScores {
  return Object.fromEntries(module.lessons.map((l, i) => [l.id, values[i]]));
}

describe("desbloqueio de módulos", () => {
  it("o limite de liberação é 70%", () => {
    assert.equal(UNLOCK_MIN_SCORE, 70);
  });

  it("a média é nula enquanto faltar alguma lição", () => {
    const partial = { [m1.lessons[0].id]: 100 };
    assert.equal(moduleAverage(m1, partial), null);
    assert.equal(moduleAverage(m1, {}), null);
  });

  it("calcula a média das melhores notas, arredondada", () => {
    const n = m1.lessons.length;
    assert.equal(moduleAverage(m1, scoresFor(m1, Array(n).fill(100))), 100);
    const mixed = scoresFor(m1, [100, 100, 100, 50].slice(0, n));
    assert.equal(moduleAverage(m1, mixed), Math.round((300 + 50) / 4));
  });

  it("o primeiro módulo está sempre liberado", () => {
    assert.equal(isModuleUnlocked(modules, 0, {}), true);
  });

  it("o segundo módulo fica bloqueado sem progresso", () => {
    assert.equal(isModuleUnlocked(modules, 1, {}), false);
  });

  it("libera o segundo módulo com média 70% em todas as lições", () => {
    const scores = scoresFor(m1, Array(m1.lessons.length).fill(70));
    assert.equal(isModuleUnlocked(modules, 1, scores), true);
  });

  it("mantém bloqueado com média abaixo de 70%", () => {
    const scores = scoresFor(m1, Array(m1.lessons.length).fill(60));
    assert.equal(isModuleUnlocked(modules, 1, scores), false);
  });

  it("não libera com nota alta se faltar uma lição", () => {
    const scores = scoresFor(m1, Array(m1.lessons.length).fill(100));
    delete scores[m1.lessons[m1.lessons.length - 1].id];
    assert.equal(isModuleUnlocked(modules, 1, scores), false);
  });

  it("lista os ids dos módulos liberados", () => {
    assert.deepEqual(unlockedModuleIds(modules, {}), [m1.id]);
    const scores = scoresFor(m1, Array(m1.lessons.length).fill(100));
    assert.deepEqual(unlockedModuleIds(modules, scores), [m1.id, m2.id]);
  });
});
