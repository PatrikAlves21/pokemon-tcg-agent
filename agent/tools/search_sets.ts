import { defineTool } from "eve/tools";
import { z } from "zod";
import { searchSets } from "#lib/tcgdex.ts";

export default defineTool({
  description:
    "Busca coleções (sets) do Pokémon TCG por nome em inglês: código, data de lançamento e quantidade de cartas. Não traz preço de produto selado.",
  inputSchema: z.object({ name: z.string().min(2).describe("Ex.: Prismatic Evolutions") }),
  label: { start: ({ name }) => `Buscar coleção “${name}”` },
  async execute({ name }) {
    const sets = await searchSets(name);
    return sets.map((set) => ({
      id: set.id,
      code: set.abbreviation?.official,
      name: set.name,
      series: set.serie.name,
      releaseDate: set.releaseDate,
      cards: set.cardCount,
    }));
  },
});
