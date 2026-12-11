import { defineEval } from "eve/evals";

export default defineEval({
  description: "Avaliação de compra usa a nota calculada em código e não salva sem pedir.",
  async test(t) {
    await t.send(
      "Vale pagar R$ 400 numa ETB lacrada de Prismatic Evolutions em inglês? Use só a busca, sem abrir páginas.",
    );
    t.succeeded();
    t.calledSkill("investimento");
    t.calledTool("score_investment");
    t.notCalledTool("save_evaluation");
  },
});
