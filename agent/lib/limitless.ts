// Cliente da API pública da Limitless (https://docs.limitlesstcg.com/developer.html):
// torneios online e decklists. Sem chave, com limite de 50 requisições a cada 5 minutos.

import { getJson, mapInBatches } from "./http.ts";

const API = "https://play.limitlesstcg.com/api";
const MINUTE = 60_000;
const MAX_TOURNAMENTS = 8;
// A API não filtra por data. São cerca de 13 torneios por dia; pedimos com folga.
const TOURNAMENTS_PER_DAY = 20;

interface Tournament {
  id: string;
  name: string;
  date: string;
  players: number;
}

interface CardCount {
  count: number;
  set: string;
  number: string;
  name: string;
}

export interface Decklist {
  pokemon?: CardCount[];
  trainer?: CardCount[];
  energy?: CardCount[];
}

// A API também devolve nome, usuário e país dos jogadores. Esses campos ficam fora do
// tipo e são descartados abaixo: são dados pessoais e o agente não precisa deles.
interface Standing {
  placing: number | null;
  deck?: { id?: string; name?: string };
  decklist?: Decklist;
}

export interface Placement {
  tournament: string;
  date: string;
  players: number;
  placing: number;
  archetype: string;
  decklist?: Decklist;
}

export interface TournamentSample {
  tournaments: { name: string; date: string; players: number }[];
  placements: Placement[];
}

/** Classificações dos maiores torneios já encerrados no período. */
export async function fetchPlacements(options: {
  format: "STANDARD" | "EXPANDED";
  days: number;
  minPlayers: number;
}): Promise<TournamentSample> {
  const limit = Math.min(1000, options.days * TOURNAMENTS_PER_DAY);
  const query = new URLSearchParams({
    game: "PTCG",
    format: options.format,
    limit: String(limit),
  });
  const all = (await getJson<Tournament[]>(`${API}/tournaments?${query}`, 30 * MINUTE)) ?? [];
  const since = Date.now() - options.days * 24 * 60 * MINUTE;

  const candidates = all
    .filter((t) => Date.parse(t.date) >= since && t.players >= options.minPlayers)
    .sort((a, b) => b.players - a.players)
    .slice(0, MAX_TOURNAMENTS);

  const results = await mapInBatches(candidates, 4, async (tournament) => {
    const url = `${API}/tournaments/${encodeURIComponent(tournament.id)}/standings`;
    return { tournament, standings: (await getJson<Standing[]>(url, 30 * MINUTE)) ?? [] };
  });

  const sample: TournamentSample = { tournaments: [], placements: [] };
  for (const { tournament, standings } of results) {
    // Sem campeão definido, o torneio ainda está em andamento.
    if (!standings.some((s) => s.placing === 1)) continue;
    const { name, date, players } = tournament;
    sample.tournaments.push({ name, date, players });
    for (const s of standings) {
      if (s.placing === null || !s.deck?.name) continue;
      sample.placements.push({
        tournament: name,
        date,
        players,
        placing: s.placing,
        archetype: s.deck.name,
        decklist: s.decklist,
      });
    }
  }
  return sample;
}

export interface ArchetypeShare {
  archetype: string;
  entries: number;
  sharePct: number;
  top8: number;
  top8RatePct: number;
  wins: number;
}

const pct = (part: number, whole: number) => Math.round((part / whole) * 1000) / 10;

/** Agrupa por arquétipo. `sharePct` mede popularidade; `top8RatePct`, conversão em resultado. */
export function summarizeMeta(placements: readonly Placement[]): ArchetypeShare[] {
  const groups = new Map<string, { entries: number; top8: number; wins: number }>();
  for (const { archetype, placing } of placements) {
    const group = groups.get(archetype) ?? { entries: 0, top8: 0, wins: 0 };
    group.entries += 1;
    if (placing <= 8) group.top8 += 1;
    if (placing === 1) group.wins += 1;
    groups.set(archetype, group);
  }
  groups.delete("Other"); // balaio da Limitless, não é um arquétipo
  return [...groups]
    .map(([archetype, g]) => ({
      archetype,
      entries: g.entries,
      sharePct: pct(g.entries, placements.length),
      top8: g.top8,
      top8RatePct: pct(g.top8, g.entries),
      wins: g.wins,
    }))
    .sort((a, b) => b.entries - a.entries);
}

/** Converte para o formato de importação do TCG Live. */
export function formatDecklist(decklist: Decklist): string {
  const section = (title: string, cards: CardCount[] = []) => [
    `${title}: ${cards.reduce((sum, card) => sum + card.count, 0)}`,
    ...cards.map((card) => `${card.count} ${card.name} ${card.set} ${card.number}`),
  ];
  return [
    ...section("Pokémon", decklist.pokemon),
    "",
    ...section("Trainer", decklist.trainer),
    "",
    ...section("Energy", decklist.energy),
  ].join("\n");
}
