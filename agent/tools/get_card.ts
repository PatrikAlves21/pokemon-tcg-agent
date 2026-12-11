import { defineTool } from "eve/tools";
import { z } from "zod";
import { getCard, summarizePrices } from "#lib/tcgdex.ts";

export default defineTool({
  description:
    "Detalhes de uma impressão específica: texto, marca de regulamento, legalidade em Standard/Expanded e preços internacionais (TCGplayer em USD, Cardmarket em EUR) com data.",
  inputSchema: z.object({
    id: z.string().describe("ID da TCGdex vindo de search_cards. Ex.: sv06-130"),
    language: z.enum(["en", "pt"]).default("en"),
  }),
  label: { start: ({ id }) => `Consultar carta ${id}` },
  async execute({ id, language }) {
    const card = await getCard(id, language);
    if (!card) throw new Error(`Carta ${id} não encontrada. Use search_cards para achar o ID.`);
    const { pricing: _pricing, ...details } = card;
    return {
      id: details.id,
      name: details.name,
      category: details.category,
      set: details.set.name,
      rarity: details.rarity,
      hp: details.hp,
      types: details.types,
      stage: details.stage,
      evolveFrom: details.evolveFrom,
      trainerType: details.trainerType,
      energyType: details.energyType,
      effect: details.effect,
      abilities: details.abilities,
      attacks: details.attacks,
      retreat: details.retreat,
      regulationMark: details.regulationMark,
      legal: details.legal,
      prices: summarizePrices(card),
      source: "TCGdex",
    };
  },
});
