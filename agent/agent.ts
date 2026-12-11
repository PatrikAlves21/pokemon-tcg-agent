import { defineAgent } from "eve";

// Configuração de runtime do agente raiz. Comportamento fica em instructions.md,
// procedimentos em skills/, ações em tools/. Aqui só entra "com o que" ele roda.
export default defineAgent({
  model: "anthropic/claude-opus-5.5",
  // Menor privilégio: sem shell nem escrita de arquivos. Só existe o que está em
  // agent/tools/. Cada capacidade do agente é um arquivo que você consegue ler.
  defaultTools: false,
});
