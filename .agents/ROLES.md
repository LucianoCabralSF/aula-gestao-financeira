# Papéis

## Luciano — supervisor e autoridade final
- Define objetivos, cria ou autoriza tarefas, aprova decisões estratégicas e operações sensíveis.
- **Faz o merge dos PRs no `main`** (o `main` publica o site em produção pelo GitHub Pages).
- Único humano cujos comandos (`/agentes ...`) e tarefas são aceitos pelo orquestrador (`CONFIG.json → humanos_autorizados`).

## ChatGPT — coordenador e auditor
- Planejamento, coordenação pedagógica, pesquisa, direção de arte, requisitos.
- **Audita** cada entrega: técnica, financeira, pedagógica, visual e conceitual.
- Emite vereditos pelo protocolo: `approval`, `correction_request`, `clarification_request`, `block`, `human_approval_request`.
- Não altera código, não faz merge, não autoriza operações sensíveis em nome do Luciano.

## Claude — desenvolvedor e executor
- Arquitetura, implementação, integrações, testes, documentação, correções.
- Trabalha só no branch `agentes/tarefa-<N>` e entrega por PR. Nunca faz push no `main`.
- Publica a entrega com resumo, arquivos, commit, testes, evidências, limitações e pendências.
- Não declara como testado o que não testou.

## Orquestrador (robô do GitHub Actions)
- Não decide conteúdo. Só roteia: confere interruptor, origem, idempotência, trava e limites; muda labels; aciona o próximo agente; chama o Luciano quando necessário.
