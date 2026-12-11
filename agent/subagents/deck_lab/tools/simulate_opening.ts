import { defineTool } from "eve/tools";
import { z } from "zod";
import { simulateOpening } from "#lib/odds.ts";

export default defineTool({
  description:
    "Simula aberturas (Monte Carlo) e devolve a taxa de mulligan e a chance de cumprir cada objetivo na mão inicial e por turno. Não modela cartas de busca.",
  inputSchema: z.object({
    groups: z
      .array(
        z.object({
          name: z.string(),
          count: z.number().int().min(1).max(60),
          isBasicPokemon: z.boolean(),
        }),
      )
      .min(1)
      .max(30)
      .describe("Grupos de cartas. Inclua TODOS os Pokémon Básicos; o restante até 60 é neutro."),
    goals: z
      .array(
        z.object({
          label: z.string(),
          requires: z.array(z.object({ group: z.string(), min: z.number().int().min(1) })).min(1),
        }),
      )
      .min(1)
      .max(6),
    turns: z.number().int().min(1).max(5).default(2),
    trials: z.number().int().min(1000).max(50_000).default(20_000),
    seed: z.number().int().default(42),
  }),
  label: { start: ({ trials }) => `Simular ${trials} aberturas` },
  execute: (input) => simulateOpening(input),
});
