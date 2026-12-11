import { webSearch } from "eve/tools/web_search";

// Ferramenta embutida do eve, reativada porque agent.ts usa defaultTools: false.
export default webSearch({ provider: "parallel" });
