import { defineTool } from "eve/tools";
import { z } from "zod";
import { getRatesToBrl } from "#lib/exchange.ts";

export default defineTool({
  description: "Cotação atual do dólar e do euro em reais, com data e hora.",
  inputSchema: z.object({}),
  execute: () => getRatesToBrl(),
});
