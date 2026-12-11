// Leitura e validação de decklists. Sem rede: quem chama resolve as cartas antes.

export interface DeckLine {
  count: number;
  name: string;
  setCode?: string;
  number?: string;
}

/**
 * - `legal`: esta impressão é legal.
 * - `reprint`: esta impressão rotacionou, mas há outra legal do mesmo Treinador/Energia.
 * - `check`: impressão antiga ou não encontrada; há um Pokémon legal de mesmo nome, mas
 *   isso não garante que o texto seja igual.
 */
export type Legality = "legal" | "reprint" | "check" | "illegal" | "unknown";

export interface ResolvedLine extends DeckLine {
  legality: Legality;
  isBasicEnergy?: boolean;
  isBasicPokemon?: boolean;
  isAceSpec?: boolean;
  isRadiant?: boolean;
}

const BASIC_ENERGY =
  /^(?:basic )?(?:\{[GRWLPFDM]\}|grass|fire|water|lightning|psychic|fighting|darkness|metal) energy$/i;

export const isBasicEnergyName = (name: string) => BASIC_ENERGY.test(name);

// "4 Dreepy TWM 128" | "3 Fire Energy". O sufixo "PH" do TCG Live (foil) é ignorado.
// O código da coleção pode começar com número ("30C"), mas sempre tem uma letra.
const WITH_PRINT = /^(\d+)x?\s+(.+?)\s+(\d*[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)?)\s+([A-Z]*\d+[a-z]?)(?:\s+PH)?$/;
const NAME_ONLY = /^(\d+)x?\s+(.+)$/;

/** Uniformiza o que varia ao colar de outros lugares: apóstrofo curvo, acento decomposto, espaços. */
const normalizeText = (text: string) =>
  text.normalize("NFC").replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").trim();

/** Maiúsculas não diferenciam cartas: "Dreepy" e "dreepy" contam para o mesmo limite. */
export const cardKey = (name: string) => normalizeText(name).toLowerCase();

export function parseDecklist(text: string): { lines: DeckLine[]; ignored: string[] } {
  const lines: DeckLine[] = [];
  const ignored: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = normalizeText(raw).replace(/^\*\s*/, "");
    // Cabeçalhos ("Pokémon: 20", "Total Cards: 60") não começam com número.
    if (!/^\d/.test(line)) {
      if (line && !/^(?:pok[eé]mon|trainers?|energy|total cards)\b/i.test(line)) ignored.push(line);
      continue;
    }
    const print = WITH_PRINT.exec(line);
    const simple = NAME_ONLY.exec(line);
    if (print) {
      lines.push({ count: +print[1]!, name: print[2]!, setCode: print[3]!, number: print[4]! });
    } else if (simple) {
      lines.push({ count: +simple[1]!, name: simple[2]! });
    } else {
      ignored.push(line);
    }
  }
  return { lines, ignored };
}

const sum = (lines: readonly ResolvedLine[]) => lines.reduce((total, l) => total + l.count, 0);

export function validateDeck(lines: readonly ResolvedLine[]) {
  const errors: string[] = [];
  const warnings: string[] = [];

  const total = sum(lines);
  if (total !== 60) errors.push(`O deck tem ${total} cartas; precisa ter exatamente 60.`);

  const copies = new Map<string, { name: string; count: number }>();
  for (const line of lines) {
    if (line.isBasicEnergy) continue;
    const key = cardKey(line.name);
    const entry = copies.get(key) ?? { name: line.name, count: 0 };
    entry.count += line.count;
    copies.set(key, entry);
  }
  for (const { name, count } of copies.values()) {
    if (count > 4) errors.push(`${name}: ${count} cópias (máximo 4).`);
  }

  const aceSpecs = sum(lines.filter((l) => l.isAceSpec));
  if (aceSpecs > 1) errors.push(`${aceSpecs} cartas ACE SPEC (máximo 1 por deck).`);
  const radiants = sum(lines.filter((l) => l.isRadiant));
  if (radiants > 1) errors.push(`${radiants} Pokémon Radiant (máximo 1 por deck).`);

  const basicPokemon = sum(lines.filter((l) => l.isBasicPokemon));
  const unknown = lines.filter((l) => l.legality === "unknown");
  if (basicPokemon === 0 && unknown.length === 0) errors.push("O deck não tem Pokémon Básico.");

  for (const line of lines) {
    const label = [line.name, line.setCode, line.number].filter(Boolean).join(" ");
    if (line.legality === "illegal") errors.push(`${label}: não é legal neste formato.`);
    if (line.legality === "unknown") errors.push(`${label}: carta não encontrada; confira.`);
    if (line.legality === "reprint") warnings.push(`${label}: legal por reimpressão mais recente.`);
    if (line.legality === "check") {
      warnings.push(`${label}: impressão não confirmada como legal; compare o texto com a versão legal de mesmo nome.`);
    }
  }

  return { valid: errors.length === 0, total, basicPokemon, errors, warnings };
}
