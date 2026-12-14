# .agents — comunicação entre agentes do Instituto Lótus

Este diretório é a **memória compartilhada** entre ChatGPT (coordenador/auditor), Claude (desenvolvedor/executor) e Luciano (supervisor). Qualquer sessão nova de qualquer agente deve ler estes arquivos antes de agir; o histórico das conversas nos aplicativos **não** é necessário.

| Arquivo | Para quê |
|---|---|
| [ROLES.md](ROLES.md) | Quem faz o quê e quem decide |
| [PROTOCOL.md](PROTOCOL.md) | Formato das mensagens, ciclo de vida das tarefas, labels |
| [SECURITY.md](SECURITY.md) | O que nunca fazer; o que exige aprovação humana |
| [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) | Contexto do projeto atual (curso GES2) |
| [ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md) | Critérios gerais de aceitação das entregas |
| [DECISIONS.md](DECISIONS.md) | Decisões de arquitetura e por quê |
| [CONFIG.json](CONFIG.json) | Configuração não secreta (limites, autores autorizados) |
| [CONFIG.example.json](CONFIG.example.json) | Modelo para reutilizar em outro repositório |
| [schemas/](schemas/) | JSON Schema da tarefa e da mensagem |
| [chatgpt/INSTRUCOES-AUDITOR.md](chatgpt/INSTRUCOES-AUDITOR.md) | Instruções permanentes do ChatGPT auditor |
| [MANUAL-LUCIANO.md](MANUAL-LUCIANO.md) | Manual simples de operação (ligar, desligar, aprovar) |
| [INSTALACAO.md](INSTALACAO.md) | Como instalar em outro repositório |
| [orquestrador/](orquestrador/) | Código do orquestrador (Node, sem dependências) e seus testes |

## Fluxo em uma linha
Issue (tarefa) → **orquestrador** aciona o **Claude** (GitHub Actions) → Claude entrega num **PR** → o **ChatGPT** audita o PR (gatilho nativo do ChatGPT Work / revisão automática do Codex) → orquestrador lê o veredito → aprova, pede correção (até 3 ciclos) ou chama o Luciano. O **merge no main é sempre do Luciano**.

## Interruptor geral
Variável do repositório `AGENTES_ATIVOS` (Settings → Secrets and variables → Actions → Variables). Qualquer valor diferente de `sim` desliga tudo imediatamente.
