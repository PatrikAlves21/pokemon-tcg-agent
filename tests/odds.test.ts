import assert from "node:assert/strict";
import { test } from "node:test";
import { simulateOpening } from "#lib/odds.ts";

/** Chance exata de não ver nenhuma de `copies` cartas em `draws` compras (hipergeométrica). */
function missChance(copies: number, draws: number) {
  let chance = 1;
  for (let i = 0; i < draws; i++) chance *= (60 - copies - i) / (60 - i);
  return chance;
}

const run = (overrides: Partial<Parameters<typeof simulateOpening>[0]> = {}) =>
  simulateOpening({
    groups: [{ name: "Básicos", count: 8, isBasicPokemon: true }],
    goals: [{ label: "básico", requires: [{ group: "Básicos", min: 1 }] }],
    turns: 2,
    trials: 20_000,
    seed: 42,
    ...overrides,
  });

test("mulligan bate com o valor exato", () => {
  assert.ok(Math.abs(run().mulliganPct - missChance(8, 7) * 100) < 1);
});

test("chance por turno bate com o valor exato", () => {
  // Com 56 básicos nunca há mulligan, então a hipergeométrica vale sem ajuste.
  const result = run({
    groups: [
      { name: "Básicos", count: 56, isBasicPokemon: true },
      { name: "Peça", count: 4, isBasicPokemon: false },
    ],
    goals: [{ label: "peça", requires: [{ group: "Peça", min: 1 }] }],
  });
  const [goal] = result.goals;
  assert.equal(result.mulliganPct, 0);
  assert.ok(Math.abs(goal!.openingHandPct - (1 - missChance(4, 7)) * 100) < 1.5);
  assert.ok(Math.abs(goal!.byTurnPct[1]! - (1 - missChance(4, 9)) * 100) < 1.5);
});

test("toda mão mantida tem Pokémon Básico", () => {
  assert.equal(run().goals[0]!.openingHandPct, 100);
});

test("a mesma semente repete o resultado", () => {
  assert.deepEqual(run(), run());
});

test("entradas inválidas falham com mensagem clara", () => {
  assert.throws(() => run({ groups: [{ name: "X", count: 61, isBasicPokemon: true }] }), /máximo é 60/);
  assert.throws(() => run({ groups: [{ name: "X", count: 4, isBasicPokemon: false }] }), /Básico/);
  assert.throws(
    () => run({ goals: [{ label: "?", requires: [{ group: "nada", min: 1 }] }] }),
    /grupo inexistente/,
  );
});
