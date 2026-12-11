// Nota ponderada de investimento. O modelo julga cada fator; a conta é feita aqui, para
// que a mesma entrada dê sempre a mesma nota. Ajuste pesos e faixas ao seu perfil.

export const WEIGHTS = {
  precoVsMercado: 0.25,
  statusImpressao: 0.2,
  colecionismo: 0.25,
  demandaCompetitiva: 0.1,
  riscoReimpressao: 0.1,
  liquidez: 0.1,
} as const;

export type Factor = keyof typeof WEIGHTS;
export const FACTORS = Object.keys(WEIGHTS) as Factor[];

export type Verdict = "COMPRAR" | "NEUTRO" | "EVITAR";

export function scoreInvestment(scores: Record<Factor, number>) {
  const raw = FACTORS.reduce((total, f) => total + scores[f] * WEIGHTS[f], 0);
  const score = Math.round(raw * 10) / 10;
  const verdict: Verdict = score >= 6.5 ? "COMPRAR" : score >= 4.5 ? "NEUTRO" : "EVITAR";
  return { score, verdict };
}
