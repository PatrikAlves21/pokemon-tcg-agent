import { defineAgent } from "eve";

export default defineAgent({
  // O agente raiz lê esta descrição para decidir quando delegar.
  description:
    "Laboratório de decks: compara e otimiza versões de um deck de Pokémon TCG com simulação de abertura. Envie a decklist completa, o formato e o objetivo.",
  model: "anthropic/claude-opus-5.5",
  defaultTools: false,
});
