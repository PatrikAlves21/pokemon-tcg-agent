# pokemon-tcg-agent

Um agente especialista em **Pokémon TCG**, feito com o [eve](https://eve.dev), o framework de
agentes da Vercel. Ele monta e valida decks, lê o metagame e avalia preços.

É um projeto de estudo: pequeno o bastante para ler inteiro, completo o bastante para mostrar
como **instructions, skills, tools, subagentes e evals** se encaixam.

## Como rodar

Você precisa do [Node.js 24+](https://nodejs.org) e de acesso a um modelo de IA.

```bash
nvm install          # usa a versão do .nvmrc; pule se já tem o Node 24
npm install
cp .env.example .env.local   # preencha AI_GATEWAY_API_KEY
npm run dev
```

Sem chave? Pule o `.env.local` e digite `/login` no terminal do agente. O uso do modelo é cobrado
pelo provedor; troque o modelo com `/model`. As fontes de cartas, torneios e câmbio são gratuitas e
não pedem chave.

Experimente:

| Pergunta | O que ela mostra |
| --- | --- |
| Quais os melhores decks do Standard agora? | Skill + tool com dados reais |
| Monte um deck de Dragapult e valide | Várias tools em sequência |
| Compare essa lista com 1 Ultra Ball a menos | Delegação ao subagente `deck_lab` |
| Vale pagar R$ 400 numa ETB de Prismatic Evolutions em inglês? | Pesquisa web + nota calculada em código |
| Salve essa avaliação | Aprovação humana antes de gravar |

## Como está organizado

```text
agent/
├── agent.ts              # modelo e configuração
├── instructions.md       # quem o agente é; lido em toda conversa
├── skills/               # como fazer cada tarefa; lido sob demanda
│   ├── deck-builder/
│   ├── investimento/
│   ├── legalidade/
│   └── meta-report/
├── tools/                # o que o agente consegue fazer; o nome do arquivo é o nome da tool
├── subagents/deck_lab/   # especialista com instruções e tools próprias
├── channels/eve.ts       # por onde falam com ele, e quem pode
└── lib/                  # código comum, invisível para o modelo
evals/                    # testes do comportamento (usam o modelo)
tests/                    # testes do código (não usam o modelo)
```

No eve, **a pasta é a configuração**: criar `agent/tools/minha_tool.ts` já dá ao agente a tool
`minha_tool`. Não há registro nem lista para atualizar.

O porquê de cada escolha está em [docs/arquitetura.md](docs/arquitetura.md).

## Comandos

| Comando | Faz |
| --- | --- |
| `npm run dev` | Abre o agente no terminal |
| `npm run check` | Tipos e testes, sem gastar tokens |
| `npm run eval` | Avalia o comportamento do agente; gasta tokens |
| `npx eve info` | Mostra o que o eve encontrou no projeto |

## Privacidade e segurança

- Chaves ficam no `.env.local`, ignorado pelo Git.
- O histórico de avaliações fica em `data/private/`, também ignorado, e só é gravado com aprovação.
- A API de torneios devolve nomes de jogadores; o agente os descarta.
- O agente não tem shell nem escrita livre de arquivos, e pede aprovação antes de abrir páginas da web.
- Em produção, o acesso vem fechado. Configure a autenticação em `agent/channels/eve.ts` antes de
  publicar. O histórico em arquivo não funciona em servidores sem disco, como a Vercel.

## Limites

- O meta vem de torneios **online**. Eventos presenciais podem diferir.
- `validate_deck` não confere a lista de banidas do Expanded.
- O simulador mede consistência de abertura, não taxa de vitória.
- Análises de preço são especulativas e não são recomendação financeira.

## Créditos

Dados de [TCGdex](https://tcgdex.dev), [Limitless TCG](https://limitlesstcg.com) e
[AwesomeAPI](https://docs.awesomeapi.com.br). Código sob a [licença MIT](LICENSE).

Projeto de fã, não oficial. Pokémon e seus nomes são marcas da Nintendo, Creatures Inc., GAME FREAK
e The Pokémon Company, sem vínculo com este repositório.
