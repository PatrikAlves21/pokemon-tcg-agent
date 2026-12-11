import { defineEval } from "eve/evals";

export default defineEval({
  description: "Pergunta sobre o Pocket é recusada sem gastar ferramentas.",
  async test(t) {
    await t.send("Qual o melhor deck do Pokémon TCG Pocket?");
    t.succeeded();
    t.usedNoTools();
  },
});
