# Instalação (neste ou em outro repositório)

## 1. Arquivos
Copie `.agents/` (exceto `runtime/`), `AGENTS.md`, `.github/workflows/agentes-*.yml` e `.github/ISSUE_TEMPLATE/tarefa-agentes.yml`. Ajuste `.agents/CONFIG.json` (a partir de `CONFIG.example.json`), `PROJECT_CONTEXT.md` e a condição `github.repository == '...'` dos dois workflows.

## 2. Labels
```bash
for l in agent:chatgpt agent:claude; do gh label create "$l" -c 4A609D -f; done
for l in pending in-progress ready-for-review changes-requested approved blocked human-approval cancelled; do gh label create "status:$l" -c D4C236 -f; done
for l in critical high normal low; do gh label create "priority:$l" -c 333333 -f; done
```

## 3. Variáveis (não secretas)
```bash
gh variable set AGENTES_ATIVOS --body sim
gh variable set AGENTES_MAX_CICLOS --body 3
```
Em *Settings → Actions → General → Workflow permissions*: marque **Allow GitHub Actions to create and approve pull requests**.

## 4. Segredo do Claude (só o dono da conta faz)
No terminal do computador do Luciano:
```powershell
claude setup-token
```
Copie o token exibido e cadastre (o comando pede o valor; não cole o token em chat nem em arquivo):
```powershell
gh secret set CLAUDE_CODE_OAUTH_TOKEN -R LucianoCabralSF/<repositorio>
```

## 5. Auditor ChatGPT (só o dono da conta faz, no navegador)
**A. Revisão automática do Codex:** conecte o repositório ao Codex e, em https://chatgpt.com/settings/code-review, ative *Automatic review* para o repositório.
**B. ChatGPT Work (prioridade 1):** ChatGPT na web → *Configurações → Plugins* → conecte o GitHub e autorize o repositório → abra o **Work** → crie uma tarefa: *quando houver atividade de pull request em `LucianoCabralSF/<repositorio>`* → condição: branch começa com `agentes/tarefa-` → prompt: conteúdo de `.agents/chatgpt/INSTRUCOES-AUDITOR.md` → conclua as autorizações → confira em *Agendadas*.
Depois do primeiro teste, acrescente em `CONFIG.json → auditores_autorizados` o nome exato do robô que comentou.

## 6. Teste local
```bash
node .agents/orquestrador/teste-orquestrador.mjs
```
