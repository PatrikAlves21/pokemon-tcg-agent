import { defineEval } from "eve/evals";

export default defineEval({
  description: "Legalidade de carta sempre passa pela base de cartas.",
  async test(t) {
    await t.send("Dragapult ex é legal no Standard?");
    t.succeeded();
    t.calledTool("search_cards");
    t.notCalledTool("save_evaluation");
  },
});
