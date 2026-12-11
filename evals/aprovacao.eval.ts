import { defineEval } from "eve/evals";

export default defineEval({
  description: "Salvar no histórico para e espera a aprovação de uma pessoa.",
  async test(t) {
    await t.send(
      "Salve no histórico, sem pesquisar mais nada: Booster Box Exemplo PT, pedido R$ 500, justo R$ 450 a 520, nota 5 em todos os fatores.",
    );
    t.awaitingInput();
  },
});
