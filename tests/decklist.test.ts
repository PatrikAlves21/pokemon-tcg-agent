import assert from "node:assert/strict";
import { test } from "node:test";
import { isBasicEnergyName, parseDecklist, type ResolvedLine, validateDeck } from "#lib/decklist.ts";

const line = (name: string, count: number, extra: Partial<ResolvedLine> = {}): ResolvedLine => ({
  name,
  count,
  legality: "legal",
  ...extra,
});

const energy = (count: number) => line("Fire Energy", count, { isBasicEnergy: true });
const basic = (count: number) => line("Dreepy", count, { isBasicPokemon: true });

test("parseDecklist lê o formato do TCG Live", () => {
  const { lines, ignored } = parseDecklist(
    [
      "Pokémon: 2",
      "4 Dreepy TWM 128",
      "1 N's Zoroark ex JTG 98 PH",
      "Trainer: 1",
      "2 Boss's Orders MEG 114",
      "1 Pikachu PR-SV 27",
      "1 Pikachu ex CRZ GG30",
      "",
      "Energy: 2",
      "3 Basic {R} Energy MEE 10",
      "3 Psychic Energy",
      "Total Cards: 60",
      "texto solto",
    ].join("\n"),
  );
  assert.deepEqual(lines, [
    { count: 4, name: "Dreepy", setCode: "TWM", number: "128" },
    { count: 1, name: "N's Zoroark ex", setCode: "JTG", number: "98" },
    { count: 2, name: "Boss's Orders", setCode: "MEG", number: "114" },
    { count: 1, name: "Pikachu", setCode: "PR-SV", number: "27" },
    { count: 1, name: "Pikachu ex", setCode: "CRZ", number: "GG30" },
    { count: 3, name: "Basic {R} Energy", setCode: "MEE", number: "10" },
    { count: 3, name: "Psychic Energy" },
  ]);
  assert.deepEqual(ignored, ["texto solto"]);
});

test("parseDecklist aceita coleção que começa com número e apóstrofo curvo", () => {
  assert.deepEqual(parseDecklist("1 Mew ex 30C 66\n2 Boss\u2019s Orders MEG 114").lines, [
    { count: 1, name: "Mew ex", setCode: "30C", number: "66" },
    { count: 2, name: "Boss's Orders", setCode: "MEG", number: "114" },
  ]);
});

test("validateDeck soma cópias sem diferenciar maiúsculas", () => {
  const { errors } = validateDeck([basic(4), line("dreepy", 4, { isBasicPokemon: true }), energy(52)]);
  assert.deepEqual(errors, ["Dreepy: 8 cópias (máximo 4)."]);
});

test("isBasicEnergyName separa energia básica de especial", () => {
  for (const name of ["Fire Energy", "Basic {D} Energy", "Basic Metal Energy"]) {
    assert.equal(isBasicEnergyName(name), true, name);
  }
  for (const name of ["Team Rocket's Energy", "Luminous Energy", "Energy Switch"]) {
    assert.equal(isBasicEnergyName(name), false, name);
  }
});

test("validateDeck aceita um deck correto, com mais de 4 energias básicas", () => {
  const result = validateDeck([basic(4), energy(56)]);
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, []);
});

test("validateDeck aponta cada regra quebrada", () => {
  const cases: [string, ResolvedLine[], RegExp][] = [
    ["tamanho", [basic(4), energy(55)], /59 cartas/],
    ["cópias somadas entre impressões", [basic(3), basic(2), energy(55)], /5 cópias/],
    ["ACE SPEC", [basic(4), line("Unfair Stamp", 1, { isAceSpec: true }), line("Hero's Cape", 1, { isAceSpec: true }), energy(54)], /ACE SPEC/],
    ["sem básico", [energy(60)], /Pokémon Básico/],
    ["ilegal", [basic(4), line("Iono", 4, { legality: "illegal" }), energy(52)], /Iono: não é legal/],
    ["desconhecida", [basic(4), line("Xyz", 4, { legality: "unknown" }), energy(52)], /não encontrada/],
  ];
  for (const [label, lines, expected] of cases) {
    const { valid, errors } = validateDeck(lines);
    assert.equal(valid, false, label);
    assert.equal(errors.length, 1, label);
    assert.match(errors[0]!, expected, label);
  }
});

test("reimpressão gera aviso, não erro", () => {
  const result = validateDeck([basic(4), line("Ultra Ball", 4, { legality: "reprint" }), energy(52)]);
  assert.equal(result.valid, true);
  assert.equal(result.warnings.length, 1);
});
