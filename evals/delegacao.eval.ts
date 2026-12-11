import { defineEval } from "eve/evals";

const DECK = `4 Dreepy TWM 128
4 Munkidori TWM 95
4 Ultra Ball MEG 131
4 Boss's Orders MEG 114
44 Psychic Energy MEE 13`;

export default defineEval({
  description: "Comparação entre versões de um deck é delegada ao deck_lab.",
  timeoutMs: 300_000,
  async test(t) {
    await t.send(
      `Compare a consistência desta lista do Standard com a versão com 1 Ultra Ball a menos e 1 Psychic Energy a mais:\n\n${DECK}`,
    );
    t.succeeded();
    t.calledAgent("deck_lab");
  },
});
