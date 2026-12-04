import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  levelFromXp,
  levelProgress,
  levelTitle,
  xpToReachLevel,
} from "@/features/gamification/level";

describe("níveis", () => {
  it("cada nível exige 100 XP a mais que o anterior", () => {
    assert.deepEqual(
      [1, 2, 3, 4, 5].map(xpToReachLevel),
      [0, 100, 300, 600, 1000],
    );
  });

  it("calcula o nível nas bordas de XP", () => {
    assert.equal(levelFromXp(0), 1);
    assert.equal(levelFromXp(99), 1);
    assert.equal(levelFromXp(100), 2);
    assert.equal(levelFromXp(299), 2);
    assert.equal(levelFromXp(300), 3);
    assert.equal(levelFromXp(599), 3);
    assert.equal(levelFromXp(600), 4);
  });

  it("calcula o progresso dentro do nível", () => {
    const p = levelProgress(150);
    assert.equal(p.level, 2);
    assert.equal(p.current, 50);
    assert.equal(p.needed, 200);
    assert.equal(p.ratio, 0.25);
  });

  it("começa o nível com a barra zerada", () => {
    assert.equal(levelProgress(0).ratio, 0);
    assert.equal(levelProgress(100).ratio, 0);
  });

  it("nomeia os níveis e repete o último título nos níveis altos", () => {
    assert.equal(levelTitle(1), "Primeiro contato");
    assert.equal(levelTitle(2), "Iniciante");
    assert.equal(levelTitle(5), "Dev em formação");
    assert.equal(levelTitle(12), "Dev em formação");
  });
});
