import { defineTool } from "eve/tools";
import { always } from "eve/tools/approval";
import { z } from "zod";
import { appendEvaluation, evaluationSchema } from "#lib/evaluations.ts";
import { scoreInvestment } from "#lib/investment.ts";

export default defineTool({
  description: "Salva uma avaliação de investimento concluída no histórico local do usuário. Recebe as notas por fator; a nota final e o veredito são calculados em código.",
  inputSchema: evaluationSchema,
  outputSchema: z.object({ saved: z.literal(true), date: z.string(), nota: z.number(), veredito: z.string() }),
  // Human-in-the-loop: grava dado pessoal em disco, então uma pessoa aprova cada chamada.
  approval: {
    request: always(),
    prompt: ({ input }) => {
      const { score, verdict } = scoreInvestment(input.fatores);
      return `Salvar no histórico: ${input.item} (${score}/10, ${verdict})?`;
    },
  },
  label: { start: ({ item }) => `Salvar avaliação de ${item}` },
  async execute(input) {
    const record = await appendEvaluation(input);
    return { saved: true as const, date: record.data, nota: record.nota, veredito: record.veredito };
  },
});
