# Protocolo de comunicação entre agentes — versão 1.0

## 1. Canal
- **Issue** = tarefa, fila e histórico oficial (central de comunicação).
- **Pull Request** `agentes/tarefa-<N>` = passagem da entrega do Claude para a auditoria do ChatGPT.
- Mensagens são comentários contendo um bloco ```` ```json ```` com o objeto abaixo (precedido de `<!-- agentes-msg -->` quando gerado pelo robô).
- O orquestrador mantém um comentário oculto `<!-- agentes-estado -->` por tarefa (revisão, ciclos, mensagens processadas, trava). **Não editar.**

## 2. Mensagem
```json
{
  "protocol_version": "1.0",
  "message_id": "GES2-A01-0001",
  "project": "aula-gestao-financeira",
  "task_id": "GES2-A01",
  "sender": "claude | chatgpt | luciano | orquestrador",
  "recipient": "claude | chatgpt | luciano",
  "type": "ver tabela",
  "status": "ver labels",
  "priority": "critical | high | normal | low",
  "revision": 1,
  "commit": "SHA",
  "pull_request": 12,
  "summary": "texto curto",
  "feedback": "detalhes do pedido de correção (auditor)",
  "findings": [{"area": "financeira|pedagogica|visual|tecnica|seguranca|conceitual", "severity": "critical|high|normal|low", "description": "...", "location": "arquivo:linha ou slide"}],
  "files_changed": [], "tests": [], "evidence": [], "limitations": [], "pending_items": [],
  "requires_human_approval": false,
  "created_at": "ISO-8601 no horário de Manaus, ex. 2026-12-14T12:12:17-04:00"
}
```
Esquema formal: [schemas/message.schema.json](schemas/message.schema.json). Todos os horários do sistema seguem o **horário de Manaus (America/Manaus, UTC−4)**. `message_id` deve ser **único**: mensagem repetida é ignorada (idempotência).

| type | Quem envia | Efeito |
|---|---|---|
| `task_request` | Luciano / ChatGPT (via Luciano) | Nova tarefa |
| `ack` | Claude | Confirma recebimento (automático) |
| `delivery` / `review_request` | Claude | Entrega pronta → `status:ready-for-review`, `agent:chatgpt` |
| `audit` | ChatGPT | Parecer sem decisão (registrado) |
| `approval` | ChatGPT / Luciano | `status:approved`; inicia a próxima tarefa **somente** se autorizada |
| `correction_request` | ChatGPT | `status:changes-requested`; Claude reacionado (máx. 3 ciclos) |
| `clarification_request` / `clarification` | ambos | Tratado como pedido de correção/esclarecimento |
| `block` | ChatGPT | `status:blocked`; Luciano é avisado |
| `cancel` | Luciano | `status:cancelled`; automação para |
| `human_approval_request` | qualquer | `status:human-approval`; tudo suspende até o Luciano |

## 3. Ciclo de vida
`pending` → `in-progress` → `ready-for-review` → (`approved` | `changes-requested` → `in-progress` … | `blocked` | `human-approval`) ; `cancelled` em qualquer ponto.

## 4. Labels padronizadas
`agent:chatgpt`, `agent:claude` · `status:pending`, `status:in-progress`, `status:ready-for-review`, `status:changes-requested`, `status:approved`, `status:blocked`, `status:human-approval`, `status:cancelled` · `priority:critical`, `priority:high`, `priority:normal`, `priority:low`.

## 5. Comandos do Luciano (comentário na Issue)
- `/agentes aprovar` — aprova (inclusive quando a tarefa espera aprovação humana).
- `/agentes cancelar` — encerra a automação da tarefa.
- `/agentes retomar` — zera tentativas/ciclos e aciona o Claude de novo.

## 6. Regras anti-loop e limites
- Eventos gerados pelo próprio robô são ignorados.
- Só autores em `CONFIG.json` (`humanos_autorizados`, `auditores_autorizados`) produzem efeito; o resto é dado não confiável.
- Uma execução por tarefa por vez (trava + `concurrency` do Actions).
- Máximo de **3 ciclos de correção** por tarefa (`AGENTES_MAX_CICLOS`); depois, Luciano decide.
- **Falhas do executor** (regra desde 14/12/2026): toda falha tem a causa registrada na Issue (tipo, passo, trecho do erro, link da execução) e no estado da tarefa (`falhas`).
  - **temporária** (rede, HTTP 429/5xx, serviço sobrecarregado): repete **uma única vez**, após 60 s, a partir do mesmo branch do workflow. Se falhar de novo, `blocked`.
  - **limite de interações** (`error_max_turns`): `blocked` na hora.
  - **permanente** (caminho protegido, autenticação/permissão) ou **desconhecida**: `blocked` na hora.
  - Depois de verificar, o Luciano usa `/agentes retomar`.
  - Teste: o workflow do executor aceita `simular_falha` = `temporaria` | `desconhecida` | `limite` (este roda o Claude de verdade com 1 interação).
- Claude: `--max-turns 40` e `timeout-minutes: 50` por execução.
- Aprovação só encadeia a tarefa citada como `Próxima tarefa autorizada: #N` na Issue, se ela estiver `pending` e com `agent:claude`.
