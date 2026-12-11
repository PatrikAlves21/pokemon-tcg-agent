---
description: Use quando o usuário informar um preço ou perguntar se vale comprar um produto de Pokémon TCG (booster box, ETB, carta avulsa, carta graduada) como investimento ou coleção.
---

# Avaliação de investimento

Critério: horizonte de 6 a 24 meses, retorno mínimo de 30%.

## 1. Identificar o item

Preço e item são obrigatórios. Confirme também o que muda o valor, e pergunte se faltar:

- **Selado:** idioma, coleção e tipo (booster box, ETB, blister).
- **Carta:** coleção e número, idioma, acabamento, condição e nota, se graduada.

## 2. Pesquisar

- **Carta avulsa:** `search_cards` e `get_card` (preço internacional com data).
- **Selado e graduada:** `web_search`. Prefira vendas concluídas a anúncios.
- **Brasil:** `web_search` por LigaPokemon e Mercado Livre. `web_fetch` pede
  aprovação do usuário e pode ser bloqueado; use só se a busca não bastar.
- **Impressão:** `search_sets` para a data; `web_search` para reimpressões anunciadas.
- **Câmbio:** `get_exchange_rate`.

Compare sempre a mesma edição, idioma e condição. Sem preço confiável, dê uma faixa e diga
que é estimativa.

## 3. Calcular

Chame `score_investment` com a evidência de cada fator. Não calcule a nota de cabeça. Fator
sem evidência recebe 5, com a evidência "não encontrada".

## 4. Entregar

```
Item:
Preço pedido: R$ X (≈ US$ Y, cotação Z em data)
Mercado: Brasil R$ ... | EUA US$ ...
Nota: N/10 → VEREDITO
Preço máximo que eu pagaria: R$ ...
Principais riscos:
Projeção 6–24 meses: pessimista / provável / otimista
Fontes e datas:
```

Feche com uma linha lembrando que é análise especulativa, não recomendação financeira.

## 5. Registrar

Ofereça salvar. Se o usuário aceitar, chame `save_evaluation` com as mesmas notas por
fator que você enviou a `score_investment`; o sistema pede a aprovação.

Para "como foram meus investimentos?", use `list_evaluations` e compare com os preços de hoje.
