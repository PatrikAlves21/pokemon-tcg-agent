---
description: Use quando o usuário perguntar o que está forte no Pokémon TCG, qual o melhor deck agora, quais as tendências ou se um arquétipo é competitivo.
---

# Relatório de meta

1. Chame `get_meta`. Para tendência, chame também com `days: 45` e compare.
2. Separe popularidade de resultado: `sharePct` alto com `top8RatePct` baixo é deck popular,
   não necessariamente bom. Com menos de 10 entradas, trate como palpite.
3. Classifique:
   - **Tier 1:** muito jogado e converte em top 8.
   - **Tier 2:** pouco jogado e converte, ou muito jogado e não converte.
   - **Rogue:** aparições isoladas.
4. Se precisar de resultados presenciais (Regionais, Internacionais), use `web_search`.

Entregue uma tabela curta, um parágrafo de leitura e a base: período, número de torneios e de
entradas, e que são eventos online.
