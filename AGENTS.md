# AGENTS.md

Instruções para agentes de IA neste repositório. A documentação completa está em [.agents/](.agents/README.md) — leia `ROLES.md`, `SECURITY.md`, `PROJECT_CONTEXT.md`, `ACCEPTANCE_CRITERIA.md` e `PROTOCOL.md` antes de agir.

- Repositório público: nunca inclua segredos, senhas, códigos de acesso ou dados pessoais.
- Trabalhe em branch `agentes/tarefa-<N>`; nunca faça push ou merge no `main` (produção).
- Testes: `node .agents/orquestrador/teste-orquestrador.mjs`; backend: `node testes/servidor-local.mjs 8790` e `node testes/teste-backend.mjs`.

## Code Review Rules

Ao revisar pull requests deste repositório (incluindo revisões automáticas), além de bugs de código, verifique e aponte como P1 quando houver:

1. **Segurança:** segredo, token, senha, código da turma/professor, dado pessoal ou dado financeiro real no diff.
2. **Correção financeira:** cálculo errado; confusão entre faturamento, recebimento, lucro e caixa; lucro calculado a partir dos dados do Comércio Nova Olinda (proibido: dados insuficientes); valor tributário (MEI/ME/Simples) sem fonte oficial em `docs/fontes-oficiais.md`.
3. **Pedagogia:** linguagem inadequada para alunos a partir de 14 anos; atividade sem feedback explicativo; conteúdo fora da ementa da aula.
4. **Visual:** slide que exige rolagem em 1280×720; fonte menor que 20 px no projetor; imagem distorcida ou sem `alt`; cores fora da identidade (#4A609D, #D4C236, #333333).
5. **Integridade:** quebra do isolamento entre alunos, do salvamento ou da anti-duplicidade; alteração de `.github/`, `.agents/CONFIG.json`, `.agents/SECURITY.md` ou `.agents/orquestrador/` por tarefa automática.

Se nada disso ocorrer e o código estiver correto, diga explicitamente que não encontrou problemas relevantes. Quando possível, termine a revisão com o bloco JSON descrito em `.agents/chatgpt/INSTRUCOES-AUDITOR.md`.
