import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { modules } from "@/content";
import { buildTrail } from "@/features/trail/build-trail";

const [m1, m2] = modules;

describe("montagem da trilha", () => {
  it("sem progresso: 1ª lição atual, demais bloqueadas, módulo 2 bloqueado", () => {
    const [t1, t2] = buildTrail(modules, {});
    assert.equal(t1.status, "in_progress");
    assert.deepEqual(
      t1.lessons.map((l) => l.status),
      m1.lessons.map((_, i) => (i === 0 ? "current" : "locked")),
    );
    assert.equal(t1.doneCount, 0);
    assert.equal(t1.average, null);
    assert.equal(t2.status, "locked");
    assert.ok(t2.lessons.every((l) => l.status === "locked"));
  });

  it("avança a lição atual conforme as lições são feitas", () => {
    const [t1] = buildTrail(modules, { [m1.lessons[0].id]: 80 });
    assert.equal(t1.lessons[0].status, "done");
    assert.equal(t1.lessons[0].score, 80);
    assert.equal(t1.lessons[1].status, "current");
    assert.equal(t1.doneCount, 1);
    assert.equal(t1.average, 80);
  });

  it("módulo 1 concluído com média >= 70% libera o módulo 2", () => {
    const scores = Object.fromEntries(m1.lessons.map((l) => [l.id, 100]));
    const [t1, t2] = buildTrail(modules, scores);
    assert.equal(t1.status, "done");
    assert.equal(t2.status, "in_progress");
    assert.equal(t2.lessons[0].status, "current");
    assert.equal(t2.previous?.doneCount, m1.lessons.length);
    assert.equal(t2.previous?.total, m1.lessons.length);
    assert.equal(t2.previousTitle, m1.title);
  });

  it("todas as lições feitas com média < 70% não concluem nem liberam", () => {
    const scores = Object.fromEntries(m1.lessons.map((l) => [l.id, 60]));
    const [t1, t2] = buildTrail(modules, scores);
    assert.equal(t1.status, "in_progress");
    assert.equal(t2.status, "locked");
    assert.ok(t1.lessons.every((l) => l.status === "done"));
  });

  it("devolve um módulo da trilha para cada módulo do conteúdo", () => {
    const trail = buildTrail(modules, {});
    assert.deepEqual(trail.map((t) => t.id), [m1.id, m2.id]);
  });
});
