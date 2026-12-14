# Manual simples — agentes trabalhando sozinhos

## Como funciona
1. Você (ou o ChatGPT, por você) cria uma **tarefa** no GitHub (botão *New issue → Tarefa para os agentes*).
2. O **Claude** é acionado sozinho, faz o trabalho e entrega num **Pull Request (PR)**.
3. O **ChatGPT** audita o PR sozinho e responde: aprova, pede correção ou chama você.
4. Se pedir correção, o Claude corrige sozinho (no máximo **3 vezes**; depois disso, você decide).
5. Quando aprovado, **você** faz o merge do PR (botão verde *Merge*), e só então a mudança vai para o site dos alunos.

## Onde acompanhar (painel)
- Todas as tarefas abertas: https://github.com/LucianoCabralSF/aula-gestao-financeira/issues?q=is%3Aissue+is%3Aopen+label%3Aagent%3Aclaude%2Cagent%3Achatgpt
- Esperando você: https://github.com/LucianoCabralSF/aula-gestao-financeira/issues?q=is%3Aopen+label%3Astatus%3Ahuman-approval%2Cstatus%3Ablocked
- Em auditoria: https://github.com/LucianoCabralSF/aula-gestao-financeira/issues?q=is%3Aopen+label%3Astatus%3Aready-for-review
- Prontas para seu merge: https://github.com/LucianoCabralSF/aula-gestao-financeira/pulls?q=is%3Aopen+head%3Aagentes
- Execuções (robôs trabalhando agora): https://github.com/LucianoCabralSF/aula-gestao-financeira/actions

Quando o sistema precisar de você, ele te **menciona** na tarefa e o GitHub te manda e-mail.

## Comandos (escreva como comentário na tarefa)
| Comando | O que faz |
|---|---|
| `/agentes aprovar` | Aprova a tarefa |
| `/agentes cancelar` | Para a automação desta tarefa |
| `/agentes retomar` | Recomeça (zera tentativas e ciclos) |

## 🛑 Desligar tudo (botão de emergência)
Abra https://github.com/LucianoCabralSF/aula-gestao-financeira/settings/variables/actions, edite **AGENTES_ATIVOS** e troque `sim` por `nao`. Efeito imediato: nenhum agente é acionado. Para religar, volte para `sim`.
Alternativa: aba **Actions** → escolha o workflow → *⋯ → Disable workflow*.

## O que continua sendo só seu
Merge no site, mexer na planilha real ou no Apps Script, contratar serviço, mudar senhas, apagar dados, mudar o escopo do curso.
