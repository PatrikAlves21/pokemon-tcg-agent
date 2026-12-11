import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { appendEvaluation, readEvaluations } from "#lib/evaluations.ts";

test("grava e relê o histórico", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "avaliacoes-"));
  process.env.EVALUATIONS_DIR = directory;
  t.after(async () => {
    delete process.env.EVALUATIONS_DIR;
    await rm(directory, { recursive: true });
  });

  assert.deepEqual(await readEvaluations(), []);
  const entry = {
    item: "Produto fictício",
    precoPedido: "R$ 100",
    precoJusto: "R$ 80 a 110",
    fatores: {
      precoVsMercado: 8,
      statusImpressao: 8,
      colecionismo: 8,
      demandaCompetitiva: 8,
      riscoReimpressao: 8,
      liquidez: 8,
    },
  };
  await appendEvaluation(entry);
  await appendEvaluation({ ...entry, item: "Linha\ncom quebra" });
  const saved = await readEvaluations();
  assert.equal(saved.length, 2);
  assert.equal(saved[0]!.item, "Produto fictício");
  assert.equal(saved[0]!.nota, 8);
  assert.equal(saved[0]!.veredito, "COMPRAR");
  assert.equal(saved[1]!.item, "Linha\ncom quebra");
});
