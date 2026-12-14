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
