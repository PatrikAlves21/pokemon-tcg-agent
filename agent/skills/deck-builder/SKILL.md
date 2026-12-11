---
description: Use quando o usuário quiser montar, melhorar ou corrigir um deck de Pokémon TCG, por arquétipo ("deck de Dragapult") ou por estratégia ("deck agressivo e barato").
---

# Montagem de deck

## 1. Entender o pedido

Assuma Standard, a menos que o usuário diga Expanded, e avise que assumiu. Pergunte o
orçamento só se ele falar em preço.

- **Por arquétipo:** o arquétipo pedido é o núcleo.
- **Por estratégia:** chame `get_meta`, escolha 2 ou 3 arquétipos que fazem aquilo, compare
  em uma linha cada e monte o melhor.

## 2. Partir de listas que já ganharam

Chame `get_decklists`. Compare as listas: o que aparece em todas é o núcleo; o que varia é
espaço de ajuste. Sem lista recente, diga isso e monte do zero com `search_cards`.

## 3. Montar

60 cartas exatas, até 4 cópias por nome (exceto Energia Básica), no máximo 1 ACE SPEC.
Leia com `get_card` o texto de toda carta cujo efeito você for explicar.

## 4. Validar

Rode `validate_deck` e corrija até `valid: true`. Nunca entregue lista não validada.

Se o erro for "carta não encontrada", confira nome e código com `search_cards` antes de trocar a
carta: a base pode não tê-la. Se não der para confirmar, mantenha a carta e avise o usuário.

## 5. Entregar

1. Lista no formato de importação do TCG Live, em bloco de código.
2. Plano de jogo: primeiros turnos e como fecha a partida.
3. Dois pontos fracos e o que trocar contra cada um.
4. Data dos dados e torneio que serviu de base.

Se o usuário quiser testar ou otimizar a lista, delegue ao `deck_lab`.
