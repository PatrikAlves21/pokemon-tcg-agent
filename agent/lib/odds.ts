// Simulação Monte Carlo da abertura. Modela mulligan e compra do turno; não modela
// cartas de busca nem o oponente.

export interface CardGroup {
  name: string;
  count: number;
  isBasicPokemon: boolean;
}

export interface Goal {
  label: string;
  requires: { group: string; min: number }[];
}

const DECK_SIZE = 60;
const HAND_SIZE = 7;

/** PRNG com semente (mulberry32): a mesma entrada sempre dá o mesmo resultado. */
function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

/** Embaralha só as `n` primeiras posições (Fisher–Yates parcial). */
function shuffleTop(deck: number[], n: number, random: () => number) {
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(random() * (deck.length - i));
    [deck[i], deck[j]] = [deck[j]!, deck[i]!];
  }
}

export function simulateOpening(input: {
  groups: CardGroup[];
  goals: Goal[];
  turns: number;
  trials: number;
  seed: number;
}) {
  const { groups, goals, turns, trials, seed } = input;
  const listed = groups.reduce((total, g) => total + g.count, 0);
  if (listed > DECK_SIZE) throw new Error(`Os grupos somam ${listed} cartas; o máximo é 60.`);
  if (!groups.some((g) => g.isBasicPokemon && g.count > 0)) {
    throw new Error("Informe ao menos um grupo de Pokémon Básico.");
  }
  const indexByName = new Map(groups.map((g, i) => [g.name, i]));
  if (indexByName.size !== groups.length) throw new Error("Há grupos com nome repetido.");
  const compiled = goals.map((goal) => ({
    label: goal.label,
    requires: goal.requires.map(({ group, min }) => {
      const index = indexByName.get(group);
      if (index === undefined) throw new Error(`O objetivo cita um grupo inexistente: ${group}.`);
      return { index, min };
    }),
  }));

  // Cada carta vira o índice do seu grupo; -1 é qualquer outra carta.
  const deck = [
    ...groups.flatMap((g, i) => Array<number>(g.count).fill(i)),
    ...Array<number>(DECK_SIZE - listed).fill(-1),
  ];
  const random = createRandom(seed);
  const hits = compiled.map(() => Array<number>(turns + 1).fill(0));
  let opened = 0;
  let mulligans = 0;

  for (let trial = 0; trial < trials; trial++) {
    for (;;) {
      shuffleTop(deck, HAND_SIZE + turns, random);
      opened += 1;
      const hasBasic = deck.slice(0, HAND_SIZE).some((i) => i >= 0 && groups[i]!.isBasicPokemon);
      if (hasBasic) break;
      mulligans += 1;
    }
    const seen = Array<number>(groups.length).fill(0);
    for (let drawn = 0; drawn < HAND_SIZE + turns; drawn++) {
      const index = deck[drawn]!;
      if (index >= 0) seen[index]! += 1;
      // turno 0 = mão inicial; a partir daí, uma compra por turno
      const turn = drawn - (HAND_SIZE - 1);
      if (turn < 0) continue;
      compiled.forEach((goal, g) => {
        if (goal.requires.every((r) => seen[r.index]! >= r.min)) hits[g]![turn]! += 1;
      });
    }
  }

  const pct = (part: number, whole: number) => Math.round((part / whole) * 1000) / 10;
  return {
    trials,
    seed,
    mulliganPct: pct(mulligans, opened),
    goals: compiled.map((goal, g) => ({
      label: goal.label,
      openingHandPct: pct(hits[g]![0]!, trials),
      byTurnPct: hits[g]!.slice(1).map((count) => pct(count, trials)),
    })),
  };
}
