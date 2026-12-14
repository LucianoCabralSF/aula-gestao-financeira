# Validação final da Aula 01 — relatório de testes em produção

Tarefa GES2-A01-VALIDACAO (Issue #7). Execução no GitHub Actions em **14/12/2026, por volta das 12h28 (horário de Manaus, UTC−4)**. Esta tarefa só relata: nenhum arquivo do curso foi alterado e nenhum achado foi corrigido.

## 1. Testes executados nesta execução

| # | Teste | Resultado | Detalhes |
|---|---|---|---|
| 1 | Suíte do backend: `node testes/servidor-local.mjs 8790` + `node testes/teste-backend.mjs` | **pass** | 52 ok, 0 falhas. Cobre isolamento entre alunos, anti-duplicidade, versões, conflito de concorrência, rascunho, sair e novo código, painel, parcial e falha de conexão (503). Roda contra o servidor local que imita o Apps Script, **não** contra a planilha real. |
| 2 | Site publicado `https://lucianocabralsf.github.io/aula-gestao-financeira/` | **pass** | HTTP 200. |
| 3 | `painel.html` publicado | **pass** | HTTP 200. |
| 4 | As 8 imagens de `assets/aula-01/` publicadas | **pass** | As 8 respondem HTTP 200 (`01-separacao-financeira` até `08-insuficiencia-caixa`, `.webp`). |
| 5 | Web App (URL de `index.html`), `?acao=ping` | **pass** | HTTP 200, `ok:true`. Chaves devolvidas: `ok`, `versao`. Sem menção a senha ou código. |
| 6 | Web App, GET sem parâmetros | **pass** | HTTP 200, `ok:true`. Chaves: `ok`, `turma`, `liberadas`, `completo`, `versao`. Nenhuma chave nem texto de senha ou código da turma. |
| 7 | Varredura do repositório por segredos | **pass, com ressalva** | Padrões buscados: tokens (GitHub, `sk-`, chaves Google), chaves privadas e atribuições de `senha`, `codigo_turma` ou `token` com valor literal. Só apareceram valores de teste obviamente fictícios, em `testes/` e no teste do orquestrador. Nenhum código de turma real, senha real ou token real. Valores não reproduzidos aqui. Ver achado T-1. |
| 8 | Conferência estática: slides × ementa e roteiro | **pass** | `index.html` tem **50 slides**, o mesmo número do `docs/roteiro-aula01.md`. As 7 atividades existem (`a1diag`, `a1class`, `a1ret`, `a1mov`, `a1contas`, `a1comp`, `a1aval`). Os 7 blocos de conteúdo seguem a ementa da §4 e o roteiro da §10 de `docs/especificacao.md`. Conferência por leitura de `index.html`, não em navegador. |
| 9 | Conferência estática: números do Comércio Nova Olinda | **pass** | Saldo inicial 5.000, recebido 12.000, pago 10.000, retirada 1.500, saldo final **5.500** e a receber **8.000** conferem com a §9 e com `docs/estudo-de-caso-e-gabarito.md`. O backend também confirma: livro-caixa 13/13 com saldo R$ 5.500, a receber 8.000, a pagar 7.815. |
| 10 | Conferência estática: ausência de cálculo de lucro | **pass** | O slide "Quanto o Comércio Nova Olinda lucrou em dezembro?" responde "não dá para saber ainda". Nenhuma conta de lucro com os dados do caso. A atividade a1ret e a avaliação reforçam "caixa não é lucro". |
| 11 | Conferência estática: MEI/ME/EPP × `docs/fontes-oficiais.md` | **pass** | MEI até R$ 81 mil/ano; DAS R$ 82,05 (comércio), R$ 86,05 (serviços), INSS R$ 81,05; ME até R$ 360 mil; EPP até R$ 4,8 milhões; DASN-SIMEI até 31 de maio. O projeto de lei do novo teto é citado como "ainda não está valendo". O DAS de R$ 965 aparece como valor fictício informado pela contabilidade. |

## 2. Evidências já existentes (não repetidas aqui)
- Teste ao vivo de 14/12/2026 com **17 verificações aprovadas** contra a planilha real (histórico do projeto).
- Teste de navegador **51/51**, descrito em `README.md` e nos docs (`testes/e2e-aula01.js`).

## 3. O que NÃO pode ser testado no GitHub Actions

| Limitação | Teste manual recomendado |
|---|---|
| Sem acesso à planilha real: não foi possível verificar gravação, versões e isolamento na planilha de produção. Os testes de backend usam o servidor local. | Repetir o fluxo com 2 contas de teste no site publicado e conferir as abas na planilha (aluno A não vê dados do B; reenvio não duplica). |
| Sem login de professor no Web App real (senha só na planilha privada): painel e parcial não testados em produção. | Abrir `painel.html` com a senha do professor e conferir alunos, notas e erros por questão. |
| Sem navegador, projetor, celular nem câmera: não foram medidos 1280×720 sem rolagem, fonte ≥ 20 px, temas claro/escuro, leitura de QR Code e rolagem lateral no celular. | Ensaio no projetor real; testar os QR Codes com 2 celulares diferentes (Android e iOS). |
| Imagens: foi verificado só o HTTP 200, não a nitidez nem a distorção. | Passar os 50 slides no projetor e olhar as 8 fotos. |
| Rede da sala: sem simular conexão ruim com 20+ alunos ao mesmo tempo. | Teste com a turma, com o roteiro de contingência (rascunho e reenvio). |
| O Web App só foi consultado por GET público. Nenhum POST foi enviado a produção, para não criar dados reais. | Fazer um cadastro de teste e apagar depois, com autorização do Luciano. |

## 4. Achados

Nenhum achado **crítico** ou **alto**. Nada foi corrigido, conforme pedido.

| ID | Área | Severidade | Localização | Achado |
|---|---|---|---|---|
| T-1 | Segurança | baixa (informativa) | `testes/servidor-local.mjs`, `testes/teste-backend.mjs`, `testes/e2e-aula01.js` | Há uma senha de professor de **teste** escrita nos arquivos de teste. É claramente fictícia e só vale no servidor local. Confirmar que **nunca** é igual à senha real da aba CONFIG. |
| T-2 | Segurança | baixa (informativa) | `index.html:715`, `painel.html:56` | A URL `/exec` do Web App está no HTML público. É esperado neste desenho, e a proteção depende do servidor. O GET público não expôs segredos (testes 5 e 6). Ele devolve `turma` e `liberadas`, informações pouco sensíveis. |
| T-3 | Visual | baixa, **não confirmada** | `index.html:223`, `228`, `266`, `346` | Há `font-size` de 16–17 px no CSS. Pelo contexto parecem ser regras de telas pequenas (celular) e de campos de formulário, não do slide projetado. **Não foi possível confirmar sem navegador**: verificar se algum texto do slide em 1280×720 fica abaixo de 20 px. |
| T-4 | Dados | baixa | `docs/fontes-oficiais.md` | Dois pontos seguem marcados como "confirmar" pelo próprio documento: o número de empregados do MEI (o site não afirma número) e o trecho da LC 123/2006 art. 18-A §7º (regra dos 20% de excesso, R$ 97.200). Ainda precisam de confirmação do Luciano. |
| T-5 | Técnica | informativa | `README.md` × `testes/teste-backend.mjs` | A suíte executada tem **52** verificações; o teste de navegador citado tem 51. Parecem suítes diferentes, mas vale padronizar a contagem em um só lugar da documentação. |

Nenhum achado de natureza financeira, pedagógica ou de experiência do aluno foi encontrado **nas conferências estáticas**. Essas áreas dependem dos ensaios manuais da seção 3.
