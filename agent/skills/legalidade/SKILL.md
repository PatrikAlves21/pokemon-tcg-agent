---
description: Use para perguntas sobre legalidade, rotação ou banimento de cartas, como "X é legal no Standard?", "meu deck é legal?" ou "o que rotacionou?".
---

# Legalidade e rotação

O Pokémon TCG não tem uma banlist central como o Yu-Gi-Oh!. No **Standard**, o que define a
legalidade é a marca de regulamento (letra no rodapé da carta). No **Expanded**, existe uma
lista de cartas banidas.

- **Uma carta:** `search_cards` com `format`, depois `get_card` na impressão encontrada.
  Cite a marca de regulamento e o campo `legal`.
- **Impressão antiga:** uma reimpressão legal libera a carta antiga se o texto for o mesmo.
  Para Pokémon, compare os textos: nome igual não significa carta igual.
- **Um deck:** `validate_deck`.
- **Próxima rotação ou banidas do Expanded:** `web_search`, priorizando pokemon.com. As
  ferramentas de carta não têm essa informação; informe a data de vigência do anúncio.
