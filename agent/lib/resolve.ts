// Descobre legalidade e tipo de cada linha da lista. As consultas são injetáveis, para testar
// sem rede.

import { cardKey, type DeckLine, isBasicEnergyName, type Legality, type ResolvedLine } from "./decklist.ts";
import { type Card, type Format, getCard, getCardByPrint, searchCards } from "./tcgdex.ts";

export interface CardSource {
  getCard: typeof getCard;
  getCardByPrint: typeof getCardByPrint;
  searchCards: typeof searchCards;
}

const tcgdex: CardSource = { getCard, getCardByPrint, searchCards };

export async function resolveLine(
  line: DeckLine,
  format: Format,
  source: CardSource = tcgdex,
): Promise<ResolvedLine> {
  if (isBasicEnergyName(line.name)) return { ...line, legality: "legal", isBasicEnergy: true };

  let card: Card | null = null;
  if (line.setCode && line.number) card = await source.getCardByPrint(line.setCode, line.number);
  // Código digitado errado pode apontar para outra carta: só vale se o nome conferir.
  if (card && cardKey(card.name) !== cardKey(line.name)) card = null;

  const legalPrints = card?.legal?.[format]
    ? []
    : await source.searchCards(line.name, { format, exact: true });

  let legality: Legality;
  if (card) {
    if (card.legal?.[format]) legality = "legal";
    else if (legalPrints.length === 0) legality = "illegal";
    else legality = card.category === "Pokemon" ? "check" : "reprint";
  } else {
    // Sem impressão válida, usa a versão legal de mesmo nome ou qualquer outra.
    const brief = legalPrints[0] ?? (await source.searchCards(line.name, { exact: true }))[0];
    card = brief ? await source.getCard(brief.id) : null;
    if (!card) return { ...line, legality: "unknown" };
    if (legalPrints.length === 0) legality = "illegal";
    else legality = card.category === "Pokemon" ? "check" : "legal";
  }

  return {
    ...line,
    legality,
    isBasicPokemon: card.category === "Pokemon" && card.stage === "Basic",
    isAceSpec: card.rarity === "ACE SPEC Rare",
    isRadiant: card.name.startsWith("Radiant "),
  };
}
