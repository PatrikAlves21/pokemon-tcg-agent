// Cliente da TCGdex (https://tcgdex.dev): cartas, coleções, legalidade e preços. Sem chave.

import { getJson } from "./http.ts";

const API = "https://api.tcgdex.net/v2";
const HOUR = 3_600_000;

export type Language = "en" | "pt";
export type Format = "standard" | "expanded";

export interface CardBrief {
  id: string;
  localId: string;
  name: string;
}

interface SetBrief {
  id: string;
  name: string;
  cardCount: { total: number; official: number };
}

export interface CardSet extends SetBrief {
  releaseDate?: string;
  abbreviation?: { official?: string };
  serie: { id: string; name: string };
}

interface PriceRange {
  lowPrice?: number | null;
  midPrice?: number | null;
  marketPrice?: number | null;
}

export interface Card extends CardBrief {
  category: string;
  rarity?: string;
  hp?: number;
  types?: string[];
  stage?: string;
  evolveFrom?: string;
  trainerType?: string;
  energyType?: string;
  effect?: string;
  abilities?: { name: string; effect: string }[];
  attacks?: { name: string; cost?: string[]; damage?: number | string; effect?: string }[];
  retreat?: number;
  regulationMark?: string;
  legal?: { standard: boolean; expanded: boolean };
  set: { id: string; name: string };
  pricing?: {
    tcgplayer?: ({ updated?: string; unit?: string } & Record<string, unknown>) | null;
    cardmarket?: {
      updated?: string;
      low?: number | null;
      trend?: number | null;
      avg30?: number | null;
    } | null;
  };
}

/** A TCGdex mistura o Pocket (jogo de celular) nas buscas; estes IDs servem para filtrá-lo. */
async function pocketSetIds(): Promise<Set<string>> {
  const series = await getJson<{ sets: { id: string }[] }>(`${API}/en/series/tcgp`, 24 * HOUR);
  return new Set(series?.sets.map((set) => set.id));
}

export async function searchCards(
  name: string,
  options: { language?: Language; format?: Format; exact?: boolean } = {},
): Promise<CardBrief[]> {
  const { language = "en", format, exact = false } = options;
  const query = new URLSearchParams({ name: exact ? `eq:${name}` : name });
  if (format) query.set(`legal.${format}`, "true");

  const [cards, pocket] = await Promise.all([
    getJson<CardBrief[]>(`${API}/${language}/cards?${query}`, 6 * HOUR),
    pocketSetIds(),
  ]);
  return (cards ?? []).filter((card) => !pocket.has(card.id.slice(0, card.id.lastIndexOf("-"))));
}

export function getCard(id: string, language: Language = "en"): Promise<Card | null> {
  return getJson<Card>(`${API}/${language}/cards/${encodeURIComponent(id)}`, 6 * HOUR);
}

export async function searchSets(name: string): Promise<CardSet[]> {
  const [sets, pocket] = await Promise.all([
    getJson<SetBrief[]>(`${API}/en/sets?${new URLSearchParams({ name })}`, 24 * HOUR),
    pocketSetIds(),
  ]);
  const matches = (sets ?? []).filter((set) => !pocket.has(set.id)).slice(-10);
  const details = await Promise.all(
    matches.map((set) => getJson<CardSet>(`${API}/en/sets/${encodeURIComponent(set.id)}`, 24 * HOUR)),
  );
  return details.filter((set) => set !== null);
}

/** Resolve o código impresso na lista ("TWM 128") para a carta correspondente. */
export async function getCardByPrint(setCode: string, number: string): Promise<Card | null> {
  const query = new URLSearchParams({ "abbreviation.official": `eq:${setCode}` });
  const [set] = (await getJson<SetBrief[]>(`${API}/en/sets?${query}`, 24 * HOUR)) ?? [];
  if (!set) return null;
  return getJson<Card>(
    `${API}/en/sets/${encodeURIComponent(set.id)}/${encodeURIComponent(number)}`,
    6 * HOUR,
  );
}

/** Reduz o bloco de preços ao que ajuda a decidir. */
export function summarizePrices(card: Card) {
  const { tcgplayer, cardmarket } = card.pricing ?? {};
  const usd = Object.entries(tcgplayer ?? {})
    .filter((entry): entry is [string, PriceRange] => typeof entry[1] === "object" && !!entry[1])
    .map(([variant, price]) => ({
      variant,
      low: price.lowPrice ?? null,
      mid: price.midPrice ?? null,
      market: price.marketPrice ?? null,
    }));
  return {
    tcgplayerUsd: usd.length > 0 ? { updated: tcgplayer?.updated ?? null, variants: usd } : null,
    cardmarketEur: cardmarket
      ? {
          updated: cardmarket.updated ?? null,
          low: cardmarket.low ?? null,
          trend: cardmarket.trend ?? null,
          avg30: cardmarket.avg30 ?? null,
        }
      : null,
  };
}
