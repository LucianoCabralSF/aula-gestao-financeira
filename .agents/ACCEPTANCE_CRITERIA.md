# Critérios gerais de aceitação

Toda entrega precisa atender, além dos critérios específicos da Issue:

## Técnica
- Testes relevantes executados e com resultado informado (`pass`/`fail`/`not-run` com motivo). Nada declarado pronto sem teste.
- Sem erros no console; sem quebrar o que já funcionava (rodar os testes existentes).
- Sem segredos, dados pessoais ou valores reais no código (ver SECURITY.md).

## Financeira
- Cálculos corretos e com memória de cálculo; conceitos (caixa × competência, faturamento × recebimento × lucro) usados com precisão.
- Valores legais/tributários com fonte oficial e data em `docs/fontes-oficiais.md`.

## Pedagógica
- Linguagem simples para 14+ anos; progressão clara; feedback explicativo nas atividades; DSDM presente.

## Visual e experiência
- Slides 1280×720 sem rolagem; menor fonte ≥ 20 px no projetor; celular sem rolagem lateral; temas claro/escuro; identidade Lótus; imagens sem distorção e com `alt`.

## Versão liberada aos alunos (depois da aula)
- Vale para toda aula liberada aos alunos: Aula 01 pelo CONFIG `completo` = SIM; Aulas 02–05 pela lista `aulas-liberadas.json`:
  - cada slide abre completo, sem revelar por clique e sem transição;
  - saem os slides de atividade com QR code, o slide "Como entrar nas atividades" e as dinâmicas em dupla/trio;
  - os flashcards de revisão ficam.
- O modo professor não muda, e `?prof` continua pedindo a senha.
- Modelo: Aula 01 (`index.html`, PRs #20 e #21).

## Entrega
- Resumo, arquivos alterados, commit, testes, evidências, limitações e pendências preenchidos em `entrega.json`.
