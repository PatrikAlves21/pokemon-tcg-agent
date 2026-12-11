import { defineTool } from "eve/tools";
import { z } from "zod";
import { readEvaluations } from "#lib/evaluations.ts";

export default defineTool({
  description: "Lista as avaliações de investimento salvas pelo usuário, da mais recente à mais antiga.",
  inputSchema: z.object({ limit: z.number().int().min(1).max(50).default(20) }),
  async execute({ limit }) {
    const all = await readEvaluations();
    return { total: all.length, evaluations: all.reverse().slice(0, limit) };
  },
});
