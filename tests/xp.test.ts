import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { modules } from "@/content";
import { levelFromXp } from "@/features/gamification/level";
import {
  REVIEW_XP,
  XP_BY_TYPE,
  xpForCorrectAnswer,
} from "@/features/gamification/xp";

describe("XP por exercício", () => {
  it("primeiro acerto vale 10, 15 e 20 XP conforme o tipo", () => {
    assert.equal(xpForCorrectAnswer("multiple_choice", false), 10);
    assert.equal(xpForCorrectAnswer("fill_blank", false), 15);
    assert.equal(xpForCorrectAnswer("drag_blocks", false), 20);
  });

  it("acertar de novo um exercício já concluído vale 2 XP de reforço", () => {
    assert.equal(REVIEW_XP, 2);
    for (const type of Object.keys(XP_BY_TYPE) as (keyof typeof XP_BY_TYPE)[]) {
      assert.equal(xpForCorrectAnswer(type, true), 2);
    }
  });

  it("uma passagem completa sem erros soma 630 XP e leva ao nível 4", () => {
    const total = modules
      .flatMap((m) => m.lessons)
      .flatMap((l) => l.exercises)
      .reduce((sum, e) => sum + xpForCorrectAnswer(e.type, false), 0);
    assert.equal(total, 630);
    assert.equal(levelFromXp(total), 4);
  });
});
