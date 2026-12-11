import assert from "node:assert/strict";
import { test } from "node:test";
import { type Factor, FACTORS, scoreInvestment, WEIGHTS } from "#lib/investment.ts";

const all = (value: number) =>
  Object.fromEntries(FACTORS.map((f) => [f, value])) as Record<Factor, number>;

test("os pesos somam 100%", () => {
  const total = Object.values(WEIGHTS).reduce((sum, w) => sum + w, 0);
  assert.ok(Math.abs(total - 1) < 1e-9);
});

test("faixas de veredito", () => {
  assert.deepEqual(scoreInvestment(all(10)), { score: 10, verdict: "COMPRAR" });
  assert.equal(scoreInvestment(all(6.5)).verdict, "COMPRAR");
  assert.equal(scoreInvestment(all(6.4)).verdict, "NEUTRO");
  assert.equal(scoreInvestment(all(4.5)).verdict, "NEUTRO");
  assert.equal(scoreInvestment(all(4.4)).verdict, "EVITAR");
});
