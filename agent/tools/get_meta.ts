import { defineTool } from "eve/tools";
import { z } from "zod";
import { fetchPlacements, summarizeMeta } from "#lib/limitless.ts";

export default defineTool({
  description:
    "Metagame atual do Pokémon TCG a partir dos maiores torneios online recentes na Limitless: participação, top 8 e vitórias por arquétipo.",
  inputSchema: z.object({
    format: z.enum(["STANDARD", "EXPANDED"]).default("STANDARD"),
    days: z.number().int().min(3).max(60).default(14),
    minPlayers: z.number().int().min(16).max(500).default(50),
  }),
  label: { start: ({ days }) => `Consultar meta dos últimos ${days} dias` },
  async execute(input) {
    const { tournaments, placements } = await fetchPlacements(input);
    return {
      format: input.format,
      tournaments,
      entries: placements.length,
      archetypes: summarizeMeta(placements).slice(0, 15),
      caveat: "Amostra de torneios online; eventos presenciais podem diferir.",
      source: "Limitless",
    };
  },
});
