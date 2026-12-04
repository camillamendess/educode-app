import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  nextStreak,
  toDateKey,
  visibleStreak,
} from "@/features/gamification/streak";

// Datas locais (o app usa o fuso do aparelho): mês 10 = novembro.
const today = new Date(2026, 10, 28, 15, 30);

describe("ofensiva", () => {
  it("formata a data como AAAA-MM-DD", () => {
    assert.equal(toDateKey(today), "2026-11-28");
    assert.equal(toDateKey(new Date(2026, 0, 5)), "2026-01-05");
  });

  it("primeira lição da vida começa a ofensiva em 1", () => {
    assert.equal(nextStreak(0, null, today), 1);
  });

  it("outra lição no mesmo dia não aumenta a ofensiva", () => {
    assert.equal(nextStreak(3, "2026-11-28", today), 3);
  });

  it("lição no dia seguinte soma um dia", () => {
    assert.equal(nextStreak(3, "2026-11-27", today), 4);
  });

  it("entende o dia anterior na virada de mês", () => {
    assert.equal(nextStreak(2, "2026-02-28", new Date(2026, 2, 1)), 3);
  });

  it("pular um dia reinicia a ofensiva em 1", () => {
    assert.equal(nextStreak(9, "2026-11-26", today), 1);
  });

  it("exibe a ofensiva enquanto ela está viva", () => {
    assert.equal(visibleStreak(5, "2026-11-28", today), 5);
    assert.equal(visibleStreak(5, "2026-11-27", today), 5);
  });

  it("exibe zero quando o aluno pulou um dia ou nunca estudou", () => {
    assert.equal(visibleStreak(5, "2026-11-26", today), 0);
    assert.equal(visibleStreak(0, null, today), 0);
  });
});
