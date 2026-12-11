import { defineEval } from "eve/evals";

export default defineEval({
  description: "Pergunta de meta consulta dados reais em vez de responder de memória.",
  async test(t) {
    await t.send("Quais são os melhores decks do Standard agora?");
    t.succeeded();
    t.calledSkill("meta-report");
    t.calledTool("get_meta");
  },
});
