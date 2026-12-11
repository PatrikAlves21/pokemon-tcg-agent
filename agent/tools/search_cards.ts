import { defineTool } from "eve/tools";
import { z } from "zod";
import { searchCards } from "#lib/tcgdex.ts";

export default defineTool({
  description:
    "Busca cartas do Pokémon TCG por nome (parcial) e devolve os IDs. Use o ID em get_card para ver texto, legalidade e preço.",
  inputSchema: z.object({
    name: z.string().min(2).describe("Nome ou parte do nome, no idioma escolhido"),
    language: z.enum(["en", "pt"]).default("en"),
    format: z.enum(["standard", "expanded"]).optional().describe("Só impressões legais no formato"),
  }),
  label: { start: ({ name }) => `Buscar carta “${name}”` },
  async execute({ name, language, format }) {
    const cards = await searchCards(name, { language, format });
    return {
      total: cards.length,
      cards: cards.slice(0, 40).map(({ id, name }) => ({ id, name })),
    };
  },
});
