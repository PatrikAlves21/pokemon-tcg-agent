import { defineTool } from "eve/tools";
import { z } from "zod";
import { fetchPlacements, formatDecklist } from "#lib/limitless.ts";

export default defineTool({
  description:
    "Decklists recentes mais bem colocadas de um arquétipo, no formato de importação do TCG Live. Use os nomes de arquétipo que get_meta devolve.",
  inputSchema: z.object({
    archetype: z.string().min(2).describe("Ex.: Dragapult"),
    format: z.enum(["STANDARD", "EXPANDED"]).default("STANDARD"),
    days: z.number().int().min(3).max(60).default(14),
    limit: z.number().int().min(1).max(5).default(3),
  }),
  label: { start: ({ archetype }) => `Buscar listas de ${archetype}` },
  async execute({ archetype, format, days, limit }) {
    const { placements } = await fetchPlacements({ format, days, minPlayers: 50 });
    const wanted = archetype.toLowerCase();
    const decks = placements
      .filter((p) => p.decklist && p.archetype.toLowerCase().includes(wanted))
      .sort((a, b) => a.placing - b.placing || b.players - a.players)
      .slice(0, limit);
    return {
      decks: decks.map(({ decklist, ...info }) => ({ ...info, list: formatDecklist(decklist!) })),
      source: "Limitless",
    };
  },
});
