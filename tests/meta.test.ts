import assert from "node:assert/strict";
import { test } from "node:test";
import { formatDecklist, type Placement, summarizeMeta } from "#lib/limitless.ts";

const place = (archetype: string, placing: number): Placement => ({
  archetype,
  placing,
  tournament: "Exemplo",
  date: "2026-01-01",
  players: 64,
});

test("summarizeMeta separa popularidade de resultado", () => {
  const [first, second] = summarizeMeta([
    place("Popular", 20),
    place("Popular", 30),
    place("Popular", 8),
    place("Campeão", 1),
  ]);
  assert.deepEqual(first, {
    archetype: "Popular",
    entries: 3,
    sharePct: 75,
    top8: 1,
    top8RatePct: 33.3,
    wins: 0,
  });
  assert.equal(second!.top8RatePct, 100);
  assert.equal(second!.wins, 1);
});

test("summarizeMeta ignora decks sem arquétipo, mas os conta no total", () => {
  const meta = summarizeMeta([place("Popular", 9), place("Other", 10)]);
  assert.deepEqual(meta.map((m) => [m.archetype, m.sharePct]), [["Popular", 50]]);
});

test("summarizeMeta aceita amostra vazia", () => {
  assert.deepEqual(summarizeMeta([]), []);
});

test("formatDecklist gera o formato do TCG Live", () => {
  const list = formatDecklist({
    pokemon: [{ count: 4, name: "Dreepy", set: "TWM", number: "128" }],
    energy: [{ count: 3, name: "Fire Energy", set: "MEE", number: "10" }],
  });
  assert.equal(list, "Pokémon: 4\n4 Dreepy TWM 128\n\nTrainer: 0\n\nEnergy: 3\n3 Fire Energy MEE 10");
});
