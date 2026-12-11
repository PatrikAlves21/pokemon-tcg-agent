import { defineTool } from "eve/tools";
import { always } from "eve/tools/approval";
import { webFetch } from "eve/tools/web_fetch";

// Uma página maliciosa poderia convencer o modelo a mandar o histórico do usuário dentro de
// uma URL. Por isso uma pessoa confere o endereço completo antes de cada acesso.
export default defineTool({
  ...webFetch,
  approval: {
    request: always(),
    prompt: ({ input }) => `Abrir esta página? ${input.url}`,
  },
});
