// GET de JSON com timeout e cache em memória. Todas as fontes externas passam por aqui.

const cache = new Map<string, { expires: number; value: unknown }>();

/** Devolve `null` em 404, para cada chamador decidir o que "não encontrado" significa. */
export async function getJson<T>(url: string, ttlMs: number): Promise<T | null> {
  const hit = cache.get(url);
  if (hit && hit.expires > Date.now()) return hit.value as T;

  const { hostname } = new URL(url);
  const response = await fetch(url, {
    headers: { accept: "application/json", "user-agent": "pokemon-tcg-agent" },
    signal: AbortSignal.timeout(20_000),
  });
  if (response.status === 404) return null;
  if (response.status === 429) {
    throw new Error(`${hostname} limitou as consultas. Aguarde alguns minutos.`);
  }
  if (!response.ok) throw new Error(`${hostname} respondeu HTTP ${response.status}.`);

  const value = (await response.json()) as T;
  cache.set(url, { expires: Date.now() + ttlMs, value });
  return value;
}

/** `Promise.all` em lotes, para não disparar dezenas de requisições de uma vez. */
export async function mapInBatches<T, R>(
  items: readonly T[],
  size: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  for (let i = 0; i < items.length; i += size) {
    results.push(...(await Promise.all(items.slice(i, i + size).map(fn))));
  }
  return results;
}
