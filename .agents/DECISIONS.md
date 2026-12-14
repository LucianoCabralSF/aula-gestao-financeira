# Decisões de arquitetura

## D1 — GitHub como canal central (14/12/2026)
Issues = tarefas e histórico; PRs = passagem para auditoria; labels = estado visível. Motivo: já existe, é gratuito, auditável e os dois agentes têm integração oficial com o GitHub.

## D2 — Claude acionado pelo GitHub Actions com a assinatura do Luciano
`anthropics/claude-code-action@v1` com `CLAUDE_CODE_OAUTH_TOKEN` (gerado por `claude setup-token`). Sem custo extra; consome a cota da assinatura. Usa o `GITHUB_TOKEN` do Actions (não exige instalar o app do Claude). Cada execução é uma **sessão nova**: o contexto vem de `.agents/` + a Issue, não da conversa do aplicativo.

## D3 — ChatGPT acionado por recursos nativos da assinatura (sem API paga)
Ordem de prioridade definida pelo Luciano: (1) **ChatGPT Work** com tarefa acionada por atividade de Pull Request; (2) **revisão automática do Codex** (lê `AGENTS.md` → "Code Review Rules"); (3) API OpenAI com teto rígido — **não contratada**; (4) semiautomático como contingência.
- Documentação oficial (consultada em 14/12/2026): tarefas do Work respondem a "atividades compatíveis de pull request"; limite de 30 execuções/h e 720/dia; Plus até 5 tarefas ativas. A documentação **não diz** se a tarefa do Work consegue comentar no GitHub, nem se PRs abertos por robô disparam a tarefa — **a validar no teste**.
- A revisão do Codex publica uma revisão no PR (comprovadamente escreve de volta), mas só aponta problemas P0/P1 e é focada em código. Por isso as regras de auditoria pedagógica/financeira/visual estão em `AGENTS.md`.

## D4 — Veredito sem bloco do protocolo (heurística)
Se o auditor autorizado publicar revisão sem o JSON do protocolo (comportamento padrão do Codex), o orquestrador infere: `APPROVED` ou "didn't find any major issues" → aprovação; `CHANGES_REQUESTED`, P0/P1, "bug", "problema" → correção; outro texto → esclarecimento (conta como ciclo). Sempre sinalizado no comentário. Preferir o JSON.

## D5 — Merge sempre humano
O `main` publica o site em produção; por isso aprovação do auditor não faz merge. O Luciano faz o merge do PR aprovado.

## D6 — Sem painel próprio
Painel = lista de Issues filtrada por labels (links no MANUAL-LUCIANO.md). GitHub Projects é opcional (exige `gh auth refresh -s project`).

## D7 — Reutilização
Tudo que é genérico está em `.agents/` + dois workflows. Para outro repositório: copiar, ajustar `CONFIG.json`, criar labels e segredo (ver INSTALACAO.md). Extrair para um repositório central de workflows reutilizáveis quando houver o 2º projeto.

## D8 — Resultado do teste de ponta a ponta (14/12/2026, horário de Manaus)
Tarefa de teste #4 (GES2-TESTE-002), PR #5. Sem intervenção humana entre as etapas:
| Horário | Evento | Evidência |
|---|---|---|
| 12:11:02 | Issue criada (pending) | Issue #4 |
| 12:11:27 | Claude acionado pelo orquestrador | Actions run 49331460865 |
| 12:12:17 | Robô publica `review_request` (rev. 1, erro proposital) | PR #5, comentário 7705570719, `github-actions[bot]` |
| 12:12:22 | ChatGPT Work (tarefa "Auditor GES2") acionado pelo evento do PR | histórico da tarefa no ChatGPT |
| 12:15:49 | ChatGPT publica `correction_request` | comentário 7705696676, `performed_via_github_app = chatgpt-codex-connector` |
| 12:16:12 | Claude reacionado (ciclo 1/3) e corrige | Actions run 49332500607 |
| 12:17:01 | Robô publica `review_request` (rev. 2) | comentário 7705741202 |
| 12:18:49 | ChatGPT publica `approval` | comentário 7705804507, via `chatgpt-codex-connector` |
| 12:19:07 | Orquestrador registra `status:approved`; sem próxima tarefa → inativo | Issue #4 |

Conclusões:
- O ChatGPT Work (gatilho nativo, assinatura Plus/Pro) **dispara com PR aberto por robô** e **escreve no GitHub** pelo app *ChatGPT Codex Connector*, **em nome da conta do Luciano** (o autor exibido é `LucianoCabralSF`). O orquestrador aceitou porque o Luciano é autor autorizado.
- A revisão automática do Codex **não reagiu** a nenhum dos PRs (#2, #3, #5) nos testes de hoje. Fica como reserva, sem dependência.
- O PR #2 (tarefa #1) não recebeu parecer: o `review_request` saiu 3 s após a abertura e a tarefa do Work ainda não estava configurada como na versão final. A tarefa #4 substitui esse teste.
- Pendente de melhoria: distinguir no orquestrador a mensagem do ChatGPT (via `chatgpt-codex-connector`) de um comentário digitado pelo próprio Luciano, usando o campo `performed_via_github_app`.
