import { defineTool } from "eve/tools";
import { z } from "zod";
import { parseDecklist, validateDeck } from "#lib/decklist.ts";
import { mapInBatches } from "#lib/http.ts";
import { resolveLine } from "#lib/resolve.ts";

export default defineTool({
  description:
    "Valida uma decklist do Pokémon TCG: 60 cartas, limite de cópias, ACE SPEC, Pokémon Básico e legalidade de cada impressão. Não confere a lista de banidas do Expanded.",
  inputSchema: z.object({
    decklist: z
      .string()
      .max(6000)
      .describe("Formato do TCG Live, uma carta por linha, nomes em inglês. Ex.: 4 Dreepy TWM 128"),
    format: z.enum(["standard", "expanded"]),
  }),
  label: { start: ({ format }) => `Validar deck (${format})` },
  async execute({ decklist, format }) {
    const { lines, ignored } = parseDecklist(decklist);
    if (lines.length === 0) throw new Error("Nenhuma carta reconhecida. Use '4 Nome SET 123'.");
    const resolved = await mapInBatches(lines, 8, (line) => resolveLine(line, format));
    return {
      format,
      checkedAt: new Date().toISOString().slice(0, 10),
      ...validateDeck(resolved),
      ignoredLines: ignored,
      source: "TCGdex",
    };
  },
});
