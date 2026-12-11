import assert from "node:assert/strict";
import { test } from "node:test";
import { type CardSource, resolveLine } from "#lib/resolve.ts";
import type { Card } from "#lib/tcgdex.ts";

const card = (extra: Partial<Card> = {}): Card => ({
  id: "ex1-1",
  localId: "1",
  name: "Exemplo",
  category: "Trainer",
  legal: { standard: true, expanded: true },
  set: { id: "ex1", name: "Coleção Fictícia" },
  ...extra,
});

const rotated = { standard: false, expanded: true };

/** Base fictícia: `print` é o que o código da lista aponta; `legal` e `any`, o que a busca acha. */
function source(data: { print?: Card; legal?: Card[]; any?: Card[] }): CardSource {
  const all = [...(data.legal ?? []), ...(data.any ?? [])];
  return {
    getCardByPrint: async () => data.print ?? null,
    searchCards: async (_name, options) => (options?.format ? data.legal : all) ?? [],
    getCard: async (id) => all.find((c) => c.id === id) ?? null,
  };
}

const line = { count: 4, name: "Exemplo", setCode: "EX", number: "1" };
const resolve = (data: Parameters<typeof source>[0]) => resolveLine(line, "standard", source(data));

test("energia básica é legal sem consultar a base", async () => {
  const offline = async () => assert.fail("não deveria consultar");
  const result = await resolveLine({ count: 9, name: "Fire Energy" }, "standard", {
    getCard: offline,
    getCardByPrint: offline,
    searchCards: offline,
  });
  assert.equal(result.legality, "legal");
  assert.equal(result.isBasicEnergy, true);
});

test("impressão legal", async () => {
  assert.equal((await resolve({ print: card() })).legality, "legal");
});

test("nome confere sem diferenciar maiúsculas", async () => {
  assert.equal((await resolve({ print: card({ name: "EXEMPLO" }) })).legality, "legal");
});

test("impressão rotacionada sem versão legal é ilegal", async () => {
  assert.equal((await resolve({ print: card({ legal: rotated }) })).legality, "illegal");
});

test("impressão rotacionada: Treinador vale por reimpressão, Pokémon pede conferência", async () => {
  const legal = [card({ id: "ex2-1" })];
  assert.equal((await resolve({ print: card({ legal: rotated }), legal })).legality, "reprint");
  const pokemon = card({ legal: rotated, category: "Pokemon" });
  assert.equal((await resolve({ print: pokemon, legal })).legality, "check");
});

test("código que aponta para outra carta é descartado", async () => {
  const other = card({ name: "Outra" });
  assert.equal((await resolve({ print: other })).legality, "unknown");
  assert.equal((await resolve({ print: other, legal: [card()] })).legality, "legal");
});

test("sem impressão: Pokémon pede conferência, carta só rotacionada é ilegal", async () => {
  assert.equal((await resolve({ legal: [card({ category: "Pokemon" })] })).legality, "check");
  assert.equal((await resolve({ any: [card({ legal: rotated })] })).legality, "illegal");
});

test("marca Pokémon Básico, ACE SPEC e Radiant", async () => {
  const basic = await resolve({ print: card({ category: "Pokemon", stage: "Basic" }) });
  assert.equal(basic.isBasicPokemon, true);
  assert.equal((await resolve({ print: card({ rarity: "ACE SPEC Rare" }) })).isAceSpec, true);
  const radiant = await resolveLine({ count: 1, name: "Radiant X", setCode: "EX", number: "1" }, "standard",
    source({ print: card({ name: "Radiant X", category: "Pokemon" }) }));
  assert.equal(radiant.isRadiant, true);
});
