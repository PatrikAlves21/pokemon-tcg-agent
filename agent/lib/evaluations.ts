// Histórico de avaliações em JSONL local. A pasta padrão está no .gitignore: preços pagos
// e coleção são dados pessoais. Em deploy serverless o disco é efêmero; troque por um banco.

import { appendFile, mkdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { z } from "zod";
import { FACTORS, type Factor, scoreInvestment, type Verdict } from "./investment.ts";

const score = z.number().min(0).max(10);
const scoresShape = Object.fromEntries(FACTORS.map((f) => [f, score])) as Record<Factor, typeof score>;

export const evaluationSchema = z.object({
  item: z.string().min(1).describe("Nome do produto ou carta, com idioma e edição"),
  precoPedido: z.string().describe("Preço avaliado, com moeda. Ex.: R$ 329,00"),
  precoJusto: z.string().describe("Faixa estimada como justa, com moeda"),
  fatores: z.object(scoresShape).describe("As mesmas notas por fator enviadas a score_investment"),
});

type EvaluationInput = z.infer<typeof evaluationSchema>;

// `fatores` é opcional na leitura: registros antigos não têm.
export type Evaluation = Omit<EvaluationInput, "fatores"> & {
  data: string;
  nota: number;
  veredito: Verdict;
  fatores?: EvaluationInput["fatores"];
};

const directory = () => resolve(process.env.EVALUATIONS_DIR || "data/private");
const file = () => join(directory(), "avaliacoes.jsonl");

export async function appendEvaluation(entry: EvaluationInput) {
  // Nota e veredito são sempre calculados aqui, nunca informados pelo modelo.
  const { score: nota, verdict: veredito } = scoreInvestment(entry.fatores);
  const data = new Date().toISOString().slice(0, 10);
  const record: Evaluation = { data, ...entry, nota, veredito };
  await mkdir(directory(), { recursive: true });
  await appendFile(file(), `${JSON.stringify(record)}\n`, "utf8");
  return record;
}

export async function readEvaluations(): Promise<Evaluation[]> {
  try {
    const text = await readFile(file(), "utf8");
    return text.split("\n").filter(Boolean).map((line) => JSON.parse(line) as Evaluation);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}
