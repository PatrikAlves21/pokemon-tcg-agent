import { defineTool } from "eve/tools";
import { z } from "zod";
import { FACTORS, scoreInvestment, WEIGHTS } from "#lib/investment.ts";

const factor = (meaning: string) =>
  z.object({
    score: z.number().min(0).max(10).describe(meaning),
    evidence: z.string().min(5).describe("Dado verificado que justifica a nota, com fonte"),
  });

export default defineTool({
  description:
    "Calcula a nota ponderada (0 a 10) e o veredito de um investimento em Pokémon TCG. Só chame depois de pesquisar cada fator.",
  inputSchema: z.object({
    precoVsMercado: factor("10 = bem abaixo do mercado; 5 = no mercado; 0 = muito acima"),
    statusImpressao: factor("10 = fora de impressão há 2+ anos; 5 = saiu há pouco; 0 = em impressão"),
    colecionismo: factor("10 = Pokémon icônico ou arte muito procurada; 0 = sem apelo"),
    demandaCompetitiva: factor("10 = carta essencial do meta; 0 = sem uso"),
    riscoReimpressao: factor("10 = reimpressão improvável; 0 = já anunciada"),
    liquidez: factor("10 = vende rápido no Brasil; 0 = difícil de vender"),
  }),
  label: { start: () => "Calcular nota de investimento" },
  execute(input) {
    return {
      ...scoreInvestment({
        precoVsMercado: input.precoVsMercado.score,
        statusImpressao: input.statusImpressao.score,
        colecionismo: input.colecionismo.score,
        demandaCompetitiva: input.demandaCompetitiva.score,
        riscoReimpressao: input.riscoReimpressao.score,
        liquidez: input.liquidez.score,
      }),
      breakdown: FACTORS.map((name) => ({ factor: name, weight: WEIGHTS[name], ...input[name] })),
    };
  },
});
