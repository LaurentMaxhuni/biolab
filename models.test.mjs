import assert from "node:assert/strict";
import { test } from "node:test";
import { cross, simulate } from "./labs/geneticsModel.ts";
import { startTrial, nextTrial, expectation } from "./labs/evolutionModel.ts";
test("Raportet mendeliane", () => {
  for (const [t, a, b, ratios] of [
    ["mono", "Yy", "Yy", [1, 3]],
    ["di", "YyRr", "YyRr", [1, 3, 3, 9]],
    ["test", "Yy", "yy", [2, 2]],
    ["poly", "AaBbCc", "AaBbCc", [1, 1, 6, 6, 15, 15, 20]],
    ["flower", "RW", "RW", [1, 1, 2]],
    ["abo", "Ai", "Bi", [1, 1, 1, 1]],
  ]) {
    const counts = {};
    for (const { trait } of cross(a, b, t))
      counts[trait] = (counts[trait] || 0) + 1;
    assert.deepEqual(
      Object.values(counts).sort((a, b) => a - b),
      ratios,
    );
    assert.equal(
      simulate(cross(a, b, t).length, 50000).reduce((a, b) => a + b),
      50000,
    );
  }
});
test("Frekuencat alelike dhe madhësia e popullatës", () => {
  for (const dark of [true, false]) {
    let trial = startTrial(100, { dark, selection: 60, mutation: 1 });
    assert.equal(
      expectation(trial.history[0], trial.env).afterSelection > 0.5,
      dark,
    );
    for (let i = 0; i < 500; i++) {
      trial = nextTrial(trial);
      const r = trial.history.at(-1);
      assert.equal(r.AA + r.Aa + r.aa, 100);
      assert.equal(r.p + r.q, 100);
      assert.equal(r.p, (2 * r.AA + r.Aa) / 2);
    }
  }
});

import { groups } from "./labs/topics.ts";
test("11 modelet e biologjisë", () => {
  assert.deepEqual(groups[1].map(([title])=>title),["Zemra","Mushkëritë","Veshkat"]);
  const models=groups.flat();
  assert.equal(models.length,11);
  const results=[10,50,40*40/60-8,3,5.25,4.2,1.8,20,100,0.75,500];
  models.forEach(([,a,b,,,f],i)=>{
    for(const x of a.slice(1,4)) for(const y of b.slice(1,4)) assert.ok(Number.isFinite(f(x,y)));
    const x=i===7?0:i===9?25:a[3];
    assert.ok(Math.abs(f(x,i===9?4:b[3])-results[i])<1e-7);
  });
});
