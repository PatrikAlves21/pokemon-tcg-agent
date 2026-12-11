# Arquitetura

Este documento explica as decisões do projeto. Para rodar, veja o [README](../README.md).

## Onde cada coisa mora

A dúvida mais comum ao montar um agente é onde colocar cada regra. A resposta depende de
**quando** o modelo precisa dela e de **quem** executa:

| Pergunta | Lugar | Exemplo neste projeto |
| --- | --- | --- |
| Vale em toda conversa? | `instructions.md` | "Nunca confie na memória" |
| É o passo a passo de uma tarefa? | `skills/` | Como montar um deck |
| Precisa de código, rede ou conta exata? | `tools/` | Validar as 60 cartas |
| Merece contexto e tools separados? | `subagents/` | Testar variações de um deck |
| Só o código usa? | `lib/` | Cliente da TCGdex |

O custo explica a separação. `instructions.md` vai em toda chamada ao modelo, então cada linha ali
é paga sempre. De uma skill, só a descrição vai sempre; o corpo é lido quando a tarefa aparece.

## O caminho de uma pergunta

"Monte um deck de Dragapult":

1. O modelo recebe `instructions.md`, a lista de tools e a **descrição** de cada skill.
2. A descrição de `deck-builder` combina com o pedido, e ele carrega a skill.
3. A skill manda partir de listas vencedoras: ele chama `get_decklists`.
4. A skill proíbe entregar sem validar: ele chama `validate_deck` até dar `valid: true`.
5. Ele responde no formato que a skill pede.

A skill conhece as tools pelo nome; as tools não sabem que skills existem. Dá para reescrever um
procedimento sem tocar em código.

## Decisões

### Conta é com código, julgamento é com o modelo

Modelos erram aritmética e variam de resposta para resposta. Em `score_investment`, o modelo dá a
nota de cada fator e cita a evidência; o código aplica os pesos. A mesma entrada sempre gera o
mesmo veredito, e dá para testar sem IA. `save_evaluation` refaz a conta ao gravar: o modelo não
escolhe a nota final.

### Menor privilégio

`defaultTools: false` remove o shell e os arquivos que o eve liga por padrão. Busca na web volta
explicitamente, com um arquivo cada. Para saber tudo o que o agente alcança, leia `agent/tools/`.

### Uma pessoa aprova o que grava ou pode vazar

`save_evaluation` grava dado pessoal em disco. Com `approval`, o eve pausa a conversa, espera a
resposta e continua de onde parou. Uma chamada negada nunca executa.

`web_fetch` também pede aprovação, e mostra a URL completa. `list_evaluations` lê dado pessoal e a
web traz texto de estranhos: sem essa pausa, uma página maliciosa poderia induzir o modelo a enviar
o histórico dentro de um endereço. As outras tools só consultam serviços fixos e rodam direto.

### O subagente começa do zero

`deck_lab` não vê a conversa nem herda as tools do agente principal. Ele tem só três, e
`simulate_opening` existe apenas nele. Assim, as rodadas de simulação não poluem o contexto da
conversa. Para reaproveitar uma tool, basta reexportá-la:

```ts
// agent/subagents/deck_lab/tools/validate_deck.ts
export { default } from "#tools/validate_deck.ts";
```

### Tools finas

Cada tool tem schema, descrição e uma chamada a `lib/`. O modelo lê as descrições para escolher a
tool, então elas dizem também o que **não** cobrem: "Não traz preço de produto selado".

### Dois tipos de teste

- `tests/` verifica o código: rápido, grátis, roda no CI.
- `evals/` verifica o comportamento: "perguntou do meta, ele consultou os dados?". Chama o modelo,
  custa dinheiro e roda quando você muda um prompt.

## Do Claude Code para o eve

Este projeto nasceu como um agente de Yu-Gi-Oh! no Claude Code. O equivalente de cada peça:

| Claude Code | eve |
| --- | --- |
| `CLAUDE.md` | `agent/instructions.md` |
| `.claude/skills/<nome>/SKILL.md` | `agent/skills/<nome>/SKILL.md` (mesmo formato) |
| `.claude/agents/<nome>.md` | `agent/subagents/<nome>/` |
| Scripts Python chamados pelo shell | `agent/tools/*.ts` com entrada tipada |
| Permissões em `settings.json` | `defaultTools: false` e `approval` |
| Anotações em `data/*.md` | Tool que grava fora do Git |

A maior diferença é para quem o agente trabalha. No Claude Code, ele roda na sua máquina, com o
seu shell. No eve, vira um serviço com API, que outras pessoas podem usar.

## Para continuar

- Um canal, como Slack ou Discord, em `agent/channels/`.
- Um relatório semanal em `agent/schedules/`.
- Um banco de dados em `lib/evaluations.ts`, para publicar o histórico.
- Arquivos de apoio numa skill (`references/`). Exigem reativar `read_file` e um sandbox.
