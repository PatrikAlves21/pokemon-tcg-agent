// Cotação do dia pela AwesomeAPI (gratuita, sem chave).

import { getJson } from "./http.ts";

interface Quote {
  bid: string;
  create_date: string;
}

export async function getRatesToBrl() {
  const url = "https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL";
  const data = await getJson<{ USDBRL: Quote; EURBRL: Quote }>(url, 10 * 60_000);
  if (!data) throw new Error("Cotação indisponível.");
  return {
    usdBrl: Number(data.USDBRL.bid),
    eurBrl: Number(data.EURBRL.bid),
    updated: data.USDBRL.create_date,
    source: "AwesomeAPI",
  };
}
