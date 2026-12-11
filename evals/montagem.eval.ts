import { defineEval } from "eve/evals";

export default defineEval({
  description: "Deck montado parte de listas reais e só é entregue depois de validado.",
  timeoutMs: 300_000,
  async test(t) {
    await t.send("Monte um deck de Dragapult para o Standard. Não precisa otimizar.");
    t.succeeded();
    t.calledSkill("deck-builder");
    t.toolOrder(["get_decklists", "validate_deck"]);
    t.calledTool("validate_deck", { output: { valid: true }, count: (count) => count >= 1 });
  },
});
