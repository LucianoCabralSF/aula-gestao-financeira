# Plano das Aulas 03, 04 e 05 · GES2 · Gestão Financeira para Pequenos Negócios

Escrito em 14/12/2026 (horário de Manaus) para as aulas de **16, 17 e 18/12/2026, das 18h às 22h**, com intervalo das **20h00 às 20h15**. Público a partir de 14 anos. **É um plano: nada foi construído nem publicado.** O site de cada aula só será construído depois do OK do Luciano.

Documentos irmãos:
- `docs/gabarito-aulas-03-05.md`: memória de cálculo de cada número (conferida duas vezes) e gabaritos.
- `testes/conferencia-aulas-03-05.mjs`: script que confere todos os números (`node testes/conferencia-aulas-03-05.mjs`).
- `docs/fontes-oficiais.md`, seção "Aulas 03 a 05": fontes de Selic, poupança, CET e tributos do Simples.

---

## 0. Resumo em uma página

| Aula | Data | Pergunta que guia a noite | Número-chave do caso |
|---|---|---|---|
| 03 · Custos e preços | 16/12 | Quanto custa o que a Dona Rita vende, e por quanto ela deve vender? | Margem de contribuição de dezembro **R$ 6.900 (34,5%)**; refrigerante a **R$ 10,00** |
| 04 · Saúde financeira | 17/12 | Afinal, quanto ela lucrou em dezembro, e o negócio está saudável? | Lucro **R$ 3.450**; ponto de equilíbrio **R$ 10.000/mês**; liquidez imediata **0,89** |
| 05 · Planejamento | 18/12 | Vale a pena crescer? Como planejar fevereiro e decidir sobre crédito? | Orçamento de fevereiro: lucro **R$ 1.725**; empréstimo com CET **58,29% a.a.** (exemplo fictício) |

**Decisões tomadas sem consulta (o Luciano estava ausente) — todas revisáveis:**
1. **O lucro passa a ser calculado a partir da Aula 03/04**, porque a Aula 03 introduz os dados que faltavam (estoque do início e do fim, compras a prazo de dezembro, DAS de dezembro pago em janeiro, pró-labore). A Aula 01 já prometia isso ("vamos fazer isso na Aula 4"). A regra do `AGENTS.md` ("lucro calculado a partir dos dados do Comércio Nova Olinda: proibido") precisa ganhar a ressalva "com os dados das Aulas 01–02". **Não alterei o `AGENTS.md`**: proposta de texto na seção 7.
2. A Aula 03 mostra a **margem de contribuição** (6.900) e as **despesas fixas** (3.450), mas o **lucro** só é montado e conferido na **DRE da Aula 04**, como a Aula 01 prometeu.
3. A **retirada de R$ 1.500** de dezembro vira o **pró-labore combinado** (despesa fixa da DRE gerencial), como no glossário da Aula 01.
4. **Frete** entra como custo variável do mês, fora do valor do estoque (simplificação declarada). **Sem depreciação.** As **taxas de cartão de dezembro** estão na mensalidade de R$ 300 ("internet/maquininha"), para não mexer nos R$ 5.000 que chegam inteiros em 30/01.
5. Para **formar preço**, as despesas fixas são divididas pelas vendas de **um mês comum (R$ 15.000, hipótese)**, não pelas de dezembro (Natal). O imposto é arredondado **para cima**: 4,825% → **5%**.
6. **Selic, poupança e CET têm fonte oficial**; juros de empréstimo, tarifas, IOF, rendimento de aplicação e preço do expositor são **exemplos fictícios** e aparecem com o selo `exemplo fictício`. Alíquotas de IOF e de imposto de renda **não** são ensinadas (só se diz que existem).
7. Aulas 03–05 **reaproveitam o motor da Aula 02** (sem backend, progresso só no aparelho) e ganham a **versão liberada aos alunos** por um arquivo estático no repositório (`aulas-liberadas.json`), sem mexer no Apps Script nem na planilha (seção 1).
8. Os **quizzes ficam** na versão liberada (são revisão com feedback, sem QR e sem envio para a planilha). Saem: slide de acesso, dinâmicas e intervalo.
9. Dinâmicas escritas para **duplas ou trios** e com **3 cartões**, porque o tamanho real da turma continua pendente (ver `plano-complementar-aula.md`).

---

## 1. Arquitetura das Aulas 02–05

### 1.1 Como a Aula 02 funciona hoje (`aula-02.html`, lido em 14/12/2026)
- **Uma página só, sem trava e sem modo professor.** Quem abre o endereço vê a mesma apresentação, inclusive no celular. Não há senha, `?prof`, QR por atividade nem liberação atividade por atividade (isso existe só na Aula 01, pelo Apps Script).
- **O aluno usa o site no celular durante a aula?** Sim, se abrir o endereço. O único QR fica no **último slide** (16) e aponta para a própria página. No celular (até 700 px) o slide rola na vertical e cada cartão aparece a cada toque em **Próximo**, como no telão. Os quizzes (atividades 1, 2 e 4) e a decisão (atividade 3) respondem na hora, com feedback.
- **Revelar por clique e transição:** cada `.rev` aparece num clique; só depois o Próximo troca de slide; Anterior volta com tudo aberto; troca de slide com *fade* de 0,4 s.
- **Progresso:** só no aparelho (`localStorage`), na chave `ges2-a02-progresso-<id do aluno>`. O id vem da sessão da Aula 01 (`ges2-gfpn-ses`, só leitura; o token nunca é usado). Sem login da Aula 01, nada é salvo. **Nada vai para a planilha.**
- **Cálculos** em `aula-02-calculos.js`, testados por `testes/teste-aula02.mjs`.
- **Não existe "versão liberada"**: depois da aula o aluno vê a mesma versão do professor, com cliques.

### 1.2 O que as Aulas 03–05 terão
**Arquivos novos (nenhum arquivo existente muda):**
| Arquivo | Para quê |
|---|---|
| `aula-03.html`, `aula-04.html`, `aula-05.html` | as apresentações (mesmo visual e motor da Aula 02) |
| `aula-motor.js` e `aula-motor.css` | o motor da Aula 02 copiado e reaproveitado pelas três aulas: escala 1280×720, revelar por clique, *fade*, tema, quizzes, decisão, flashcards, progresso por aluno, modo liberado. A Aula 02 continua com o motor dela, intocado. |
| `aula-03-calculos.js`, `aula-04-calculos.js`, `aula-05-calculos.js` | contas dos simuladores (centavos inteiros), com testes `testes/teste-aula03.mjs` etc. |
| `aulas-liberadas.json` | lista das aulas liberadas aos alunos (ver 1.3) |
| `caderno-ges2.xlsx` | modelo de planilha do caderno (Aula 05), gerado por script, com fórmulas que funcionam fora do site |

**(a) Versão do professor (a da aula)** — é o comportamento da Aula 02, mais:
- slide 2 **"Abra a aula no celular"** com QR para a própria página (a Aula 02 só tinha o QR no fim);
- cada slide tem um id (`#a3-s7`, por exemplo), para o QR e o roteiro poderem apontar para um slide;
- **dinâmicas** com enunciado, cronômetro e a folha impressa correspondente;
- **flashcards** (cartão que vira no clique) antes do encerramento;
- quizzes com **feedback de acerto e de erro por alternativa** (a Aula 02 tem um só texto para os dois casos);
- alternativas **embaralhadas** na construção (na Aula 02 a certa é quase sempre a primeira).

**(b) Versão liberada aos alunos (depois da aula)** — segue a regra de `ACCEPTANCE_CRITERIA.md`:
- cada slide abre **completo, sem revelar por clique e sem transição**;
- **saem** o slide "Abra a aula no celular" (QR), as **dinâmicas em dupla/trio** e o **intervalo** (todos marcados com `data-soprof`);
- **ficam** os flashcards, os simuladores, os quizzes e a decisão (são o material de revisão e não usam QR nem planilha);
- na barra aparece "Versão de estudo".

### 1.3 Mecanismo de liberação (sem Apps Script e sem planilha)
Arquivo estático no repositório:
```json
{ "liberadas": ["a03"] }
```
Regra que cada aula (03–05) aplica ao abrir:
1. Se o endereço tem `?prof`, mostra **sempre** a versão do professor.
2. Senão, lê `aulas-liberadas.json` (com `cache: 'no-store'` e `?v=<hora>` para não pegar cópia velha). Se o id da aula está na lista → **versão liberada**.
3. Se o arquivo não carregar (sem internet, erro), mostra a **versão da aula** — o mesmo que a Aula 02 faz hoje. Ou seja, uma falha nunca esconde conteúdo do professor no meio da aula.
4. Para não "piscar" a versão errada, a apresentação espera a resposta por até 1,5 s antes de aparecer.

**Como liberar:** o Luciano pede "libera a Aula 03 para os alunos"; o agente abre um PR que acrescenta `"a03"` na lista; o Luciano faz o merge; o GitHub Pages atualiza em 1–2 minutos. Desfazer = tirar da lista. Fica tudo registrado no histórico.

**Senha no `?prof`?** Nas Aulas 03–05, **não**. Motivo: sem mudar o Apps Script não há onde conferir senha com segurança, e uma senha escrita no HTML seria pública (o repositório é aberto). A versão do professor não guarda nenhum segredo: os gabaritos dos quizzes já estão no código da página, como na Aula 02. Se o Luciano quiser senha mesmo assim, a saída segura é reaproveitar o login de professor da Aula 01 (ação `prof_parcial`, que já existe no backend) — fica como opção, não como padrão.

**Relação com a Aula 01:** a Aula 01 continua com o seu próprio interruptor ("Liberar o site completo", na planilha). `aulas-liberadas.json` vale para as Aulas 02–05. Sugestão de texto para `ACCEPTANCE_CRITERIA.md` na seção 7.

**Aula 02 (15/12):** **nada muda antes nem durante a aula.** Depois das 22h de 15/12, num PR separado e com OK, a Aula 02 pode ganhar o mesmo trecho de liberação (marcando com `data-soprof` o slide 10, de intervalo, e escondendo o QR do slide 16).

### 1.4 Progresso e dados do aluno
- Chaves próprias: `ges2-a03-progresso-<id>`, `ges2-a04-progresso-<id>`, `ges2-a05-progresso-<id>`. Identidade lida da sessão da Aula 01 (`ges2-gfpn-ses`), só leitura, como na Aula 02.
- Cada aluno tem a **sua instância** do caso: os simuladores começam com os números do Comércio Nova Olinda e guardam as mudanças e decisões do aluno no aparelho dele.
- **Não grava na planilha** (as abas CUSTOS, PRECIFICACAO, DRE, BALANCO, INDICADORES, SIMULACOES e PLANO_ACAO continuam vazias). Gravar exige mudar o Apps Script, testar e ter OK: fica como pendência (seção 7).
- Aula 05, **"Meu caderno"**: (1) "Imprimir ou salvar PDF" monta uma página com o que está salvo neste aparelho nas Aulas 02–05 (respostas, decisões, plano de ação), sem nada do servidor; (2) "Baixar a planilha do caderno" entrega `caderno-ges2.xlsx` com os números do caso e fórmulas (o aluno troca pelos números do negócio dele). Nenhum dado pessoal vai no arquivo.

---

## 2. O caso continua: dados novos (detalhes e contas em `gabarito-aulas-03-05.md`)

**Já existia e não muda (Aulas 01–02):** saldo inicial 5.000; vendas 20.000; recebido 12.000; pago 10.000 (mercadorias 7.000, aluguel 1.200, frete 900, energia/água 450, internet/maquininha 300, embalagens 150); retirada 1.500; saldo final 5.500; a receber 8.000; a pagar em janeiro: Rio Negro 3.200, aluguel 1.200, energia 450, DAS 965, Atacado Madeira 2.000. **Esses dados não bastam para o lucro**, porque não dizem quanto custou a mercadoria **vendida**.

**Entra na Aula 03:**
| Dado | Valor |
|---|---|
| Estoque em 01/12 e em 31/12 (contagens) | 8.000 e 9.115 |
| Compras de mercadorias de dezembro | 7.000 pagas + 3.200 (Rio Negro) + 2.000 (Atacado Madeira) = 12.200 |
| CMV | 8.000 + 12.200 − 9.115 = **11.085** |
| DAS de dezembro (pago em 20/01) | 965 = 4,825% das vendas |
| Pró-labore | 1.500 por mês |
| Variáveis / fixas | **13.100** (65,5%) / **3.450** |
| Margem de contribuição | **6.900 (34,5%)** |
| Equipamentos | 9.000 (sem depreciação) |
| Contas antigas em 01/12 | nenhuma (hipótese) |

**Aula 04:** lucro **3.450** (17,25%); caixa subiu só 500; PL de 22.000 para **25.450**; ativo 31.615; passivo 6.165; liquidez corrente **3,67**, imediata **0,89**; endividamento **19,5%**; rentabilidade **15,68% no mês**; PE **10.000**; margem de segurança **50%**.

**Aula 05:** fevereiro orçado com vendas 15.000 → lucro **1.725** (pessimista 12.000 → 690; otimista 18.000 → 2.760; meta 16.000 → 2.070; realizado 14.200 → 1.449); expositor de R$ 6.000; empréstimo de exemplo (3% a.m., 12 × 602,77, CET 58,29% a.a.); loja "10x de 600 sem juros" ou 5.400 à vista (juros embutidos 1,96% a.m.); reserva de 3.250 em 7 meses guardando 500.

---

## 3. Aula 03 · Custos e preços (16/12/2026)

### 3.1 Objetivos (ao final, o aluno consegue…)
1. Separar **custo** de **despesa** e **fixo** de **variável**, com a regra "se vender o dobro, esse gasto dobra?".
2. Calcular o **custo das mercadorias vendidas** a partir do estoque e das compras.
3. Calcular e explicar a **margem de contribuição**, total e por produto.
4. Diferenciar **markup** (sobre o custo) de **margem** (sobre o preço).
5. Formar um preço com o **markup divisor** e compará-lo com o do concorrente.
6. Calcular **quanto vender a mais** para uma promoção não dar prejuízo.

### 3.2 Roteiro 18h–22h (DSDM)
| Horário | Slides | DSDM | O que acontece |
|---|---|---|---|
| 18h00–18h20 | 1–5 | Diagnosticar | Capa, acesso pelo celular, roteiro DSDM, "dá para saber o lucro?", os dados que faltavam |
| 18h20–19h00 | 6–9 | Diagnosticar | Custo × despesa, fixo × variável; CMV; **dinâmica 1** (12 min); correção no telão |
| 19h00–19h40 | 10–11 | Simular | Margem de contribuição; atividade 1 (quiz) |
| 19h40–20h00 | 12 | Simular | Simulador markup × margem (a turma prevê antes) |
| 20h00–20h15 | 13 | — | Intervalo |
| 20h15–21h00 | 14–16 | Decidir | Preço pelo markup divisor; calculadora de preço; **dinâmica 2** (15 min) |
| 21h00–21h30 | 17–18 | Decidir | Promoções (simulador); atividade 2 (quiz) |
| 21h30–21h40 | 19 | Monitorar | Três números para acompanhar todo mês |
| 21h40–22h00 | 20–22 | Monitorar | Avaliação final, flashcards, encerramento |

### 3.3 Slides (22 na versão do professor; 18 na liberada)
`[sp]` = só na versão do professor (sai da versão liberada). "Cliques" = o que aparece a cada Próximo, na ordem.

1. **Capa** · "Aula 03 · Custos e preços". Texto: "Quanto custa o que você vende? E por quanto vender sem perder dinheiro?" Nota: todos os números são fictícios; selos `hipótese` e `exemplo fictício`. Cliques: 0.
2. **[sp] Abra a aula no celular** · QR para `aula-03.html`; "Entre antes pela Aula 01 para salvar o seu progresso; sem login, nada fica salvo". Cliques: 0.
3. **Roteiro DSDM de hoje** · 4 cartões: Diagnosticar (custos de dezembro), Simular (margem e markup), Decidir (preço e promoção), Monitorar (três números do mês). Cliques: 4.
4. **Dá para saber o lucro de dezembro?** · Cartões: vendeu 20.000; pagou 10.000; caixa 5.500 (3 cliques). Pergunta para a turma (1). Resposta (1): "Ainda não. Falta saber quanto custou o que foi **vendido**. Hoje a Dona Rita traz os dados que faltavam." Cliques: 5.
5. **Os dados que faltavam** · Tabela linha a linha: estoque 01/12 R$ 8.000; estoque 31/12 R$ 9.115; compras a prazo de dezembro já conhecidas (Rio Negro 3.200, Atacado Madeira 2.000); DAS de dezembro 965, pago em 20/01; pró-labore combinado 1.500 (5 cliques). Nota (1): "Hipótese do caso: em 01/12 não havia contas antigas a pagar nem a receber." Cliques: 6.
6. **Custo ou despesa? Fixo ou variável?** · Cartões: Custo (o que está ligado ao produto vendido); Despesa (o que mantém a loja funcionando); Variável (acompanha as vendas); Fixo (igual vendendo muito ou pouco) (4 cliques). Nota (1): "Regra prática: se a loja vender o dobro, esse gasto dobra? Se sim, é variável." Cliques: 5.
7. **Comprou 12.200. Quanto custou o que vendeu?** · Pergunta visível. Tabela: estoque do início 8.000; + compras 12.200; = disponível 20.200; − estoque do fim 9.115; **= CMV 11.085** (5 cliques). Nota (1): "R$ 1.115 viraram mercadoria parada na prateleira." Cliques: 6.
8. **[sp] Dinâmica 1 · Custo ou despesa? Fixo ou variável?** · Enunciado resumido e cronômetro de 12 min (enunciado completo em 3.6). Cliques: 0.
9. **Dezembro classificado** · Tabela com 8 linhas (uma por clique): mercadoria vendida 11.085 (custo variável); frete 900 (custo variável); embalagens 150 (variável); DAS 965 (variável: % das vendas); aluguel 1.200 (fixa); energia/água 450 (fixa: varia pouco e não acompanha as vendas); internet/maquininha 300 (fixa); pró-labore 1.500 (fixa). Totais (1): variáveis 13.100; fixas 3.450. Cliques: 9.
10. **Margem de contribuição: o que sobra de cada venda** · Conceito (1): "MC = vendas − custos e despesas variáveis". Dezembro (1): 20.000 − 13.100 = **6.900**. Percentual (1): "de cada R$ 100 vendidos, sobram R$ 34,50". Pergunta (1): "Com R$ 6.900 dá para pagar as fixas de R$ 3.450? E o que sobra, é lucro?" Resposta (1): "Paga e sobra. Amanhã montamos a DRE e conferimos o lucro de verdade." Cliques: 5.
11. **Atividade 1 · CMV e margem** (quiz, 3 questões, abas Questão 1/2/3). Cliques: 0.
12. **Simulador · Põe 50% em cima: ganha 50%?** · Entradas: custo (6,00), markup % (50). Saídas (3 cliques, um por cartão): preço; margem sobre o preço; lucro depois de imposto 5% e fixas 23%. Nota (1): "Markup de 30%: R$ 7,80 → prejuízo de R$ 0,38 por unidade." Cliques: 4. A turma prevê antes de cada clique.
13. **[sp] Intervalo** · Pergunta para levar: "Se o seu produto custa R$ 6, por quanto você venderia? Por quê?" Cliques: 1.
14. **Preço pelo markup divisor** · Fórmula visível: preço = custo ÷ (1 − (imposto + fixas + lucro)). Cliques: imposto **5%** (4,825% arredondado para cima) (1); fixas **23%** = 3.450 ÷ 15.000, vendas de um mês comum `hipótese` (1); lucro desejado **12%** (1); soma 40% → divisor 0,60 (1); refrigerante: 6,00 ÷ 0,60 = **R$ 10,00** (1); nota (1): "Por que 15.000 e não 20.000? Dezembro tem Natal. Preço feito com o mês forte fica barato demais nos meses fracos." Cliques: 6.
15. **Simulador · Calculadora de preço** · Entradas: custo, imposto %, fixas %, lucro %, preço do concorrente (opcional). Saídas (3 cliques): preço sugerido; multiplicador; de onde vem cada centavo (barra: custo, imposto, fixas, lucro). Com o preço do concorrente: MC e lucro nesse preço. Casos extremos: soma dos percentuais ≥ 100% → "Não existe preço que cubra tudo isso: reveja os percentuais"; custo vazio ou zero → não calcula. Cliques: 3.
16. **[sp] Dinâmica 2 · Preço justo** · Cronômetro de 15 min; 3 cartões de produto (enunciado em 3.6). Cliques: 0.
17. **Simulador · Promoção: quanto vender a mais?** · Pergunta visível: "10% de desconto no refrigerante. Quanto a Dona Rita precisa vender a mais só para empatar?" Entradas: preço 10,00, custo 6,00, imposto 5%, desconto %. Cliques: preço com desconto 9,00 (1); MC nova 2,55 (1); 3,50 ÷ 2,55 = 1,37 → **37% a mais** (1); nota (1): "Promoção vale a pena para girar estoque parado, produto perto da validade ou trazer o cliente para outros produtos. Com 40% de desconto, cada venda dá prejuízo: nenhum volume compensa." Casos extremos: desconto que zera ou deixa a MC negativa; desconto 0. Cliques: 4.
18. **Atividade 2 · Markup, preço e promoção** (quiz, 3 questões). Cliques: 0.
19. **Monitorar · três números do mês** · Cartões (3 cliques): MC% do mês (dezembro 34,5%); estoque parado (compras − CMV: dezembro +1.115); preço × concorrente dos 5 produtos que mais vendem. Rotina (1): "Último dia do mês: contar o estoque, calcular CMV e MC, comparar com o mês anterior." Cliques: 4.
20. **Avaliação final** (quiz, 4 questões). Cliques: 0.
21. **Flashcards de revisão** · 10 cartões que viram no toque (3.7). Cliques: 0.
22. **Encerramento · leve para casa** · 4 passos um a um (4 cliques): conte o estoque; separe fixos e variáveis; calcule a sua MC; forme o preço com o divisor. Resultado do aluno nas atividades; "Amanhã: o lucro de dezembro na DRE". Cliques: 4.

### 3.4 Simuladores da Aula 03
| Slide | Simulador | Entradas (padrão) | Saídas | Casos extremos a testar |
|---|---|---|---|---|
| 12 | Markup × margem | custo 6,00; markup 50% | preço 9,00; margem 33,33%; MC 2,55; lucro 0,48 | markup 0 (prejuízo = imposto + fixas); markup 30% (prejuízo 0,38); custo 0 |
| 15 | Calculadora de preço | custo 6,00; imposto 5; fixas 23; lucro 12; concorrente vazio | preço 10,00; multiplicador 1,6667; barra 6,00/0,50/2,30/1,20 | soma ≥ 100%; lucro negativo; concorrente abaixo do custo |
| 17 | Promoção | preço 10,00; custo 6,00; imposto 5%; desconto 10% | preço 9,00; MC 2,55; vender 37,25% a mais | desconto 0; 35% (20 vezes); 40% (MC negativa: "nenhum volume compensa"); 100% |

### 3.5 Quizzes da Aula 03 (feedback de acerto e de erro; na construção, embaralhar as alternativas)
**Atividade 1 · CMV e margem**
1. *Em dezembro a Dona Rita comprou R$ 12.200 de mercadorias, mas o custo das mercadorias vendidas foi R$ 11.085. Por quê?*
   - a) **Parte do que foi comprado ficou na prateleira: o estoque subiu de 8.000 para 9.115.** ✔ "Isso. CMV = estoque do início + compras − estoque do fim. Os R$ 1.115 que sobraram ainda não foram vendidos."
   - b) Porque ela só pagou R$ 7.000 até agora. ✘ "Pagar é caixa. O custo da mercadoria vendida não depende de quando ela paga o fornecedor."
   - c) Porque o frete foi descontado da compra. ✘ "O frete é outro gasto (R$ 900). A diferença de 1.115 está na prateleira: compare o estoque do início e do fim."
2. *Qual destes gastos é variável?*
   - a) **As sacolas e embalagens.** ✔ "Certo: quanto mais vende, mais sacola gasta."
   - b) O aluguel do ponto. ✘ "O aluguel é o mesmo vendendo muito ou pouco: é fixo. Pergunte: se vender o dobro, esse gasto dobra?"
   - c) A mensalidade da internet e da maquininha. ✘ "Mensalidade não muda com as vendas: é fixa."
3. *Qual foi a margem de contribuição de dezembro?*
   - a) **R$ 6.900.** ✔ "Isso: 20.000 − 13.100 (mercadoria vendida 11.085 + frete 900 + embalagens 150 + DAS 965) = 6.900, ou 34,5%."
   - b) R$ 8.915. ✘ "Você tirou só a mercadoria (20.000 − 11.085). Frete, embalagens e DAS também acompanham as vendas."
   - c) R$ 7.800. ✘ "Você usou a compra (12.200). Use o custo do que foi **vendido** (11.085) e some os outros variáveis."

**Atividade 2 · Markup, preço e promoção**
1. *O refrigerante custa R$ 6,00 e a Dona Rita vende por R$ 9,00. Qual é o markup e qual é a margem?*
   - a) **Markup de 50% sobre o custo e margem de 33,3% sobre o preço.** ✔ "Certo: 3 ÷ 6 = 50%; 3 ÷ 9 = 33,3%. E ainda faltam imposto e fixas: o lucro fica em R$ 0,48."
   - b) Os dois são 50%. ✘ "Markup divide pelo custo (6); margem divide pelo preço (9). Os R$ 3 são os mesmos, as bases não."
   - c) Markup de 33,3% e margem de 50%. ✘ "Trocou as bases: markup é sobre o custo, margem é sobre o preço."
2. *Com imposto 5%, fixas 23% e lucro 12%, qual o preço de um arroz que custa R$ 21,00?*
   - a) **R$ 35,00.** ✔ "Isso: 1 − 0,40 = 0,60; 21 ÷ 0,60 = 35. Confira: 5% de 35 = 1,75; 23% = 8,05; 12% = 4,20; 21 + 1,75 + 8,05 + 4,20 = 35."
   - b) R$ 29,40. ✘ "Você somou 40% em cima do custo (21 × 1,4). Os percentuais são do **preço**: divida por 0,60."
   - c) R$ 25,20. ✘ "21 × 1,2 só cobre o lucro em cima do custo; faltam imposto e fixas. Use o divisor 0,60."
3. *Promoção de 10% no refrigerante (de R$ 10,00 para R$ 9,00). Para manter a mesma margem total, quanto precisa vender a mais?*
   - a) **Cerca de 37% a mais.** ✔ "Certo: a MC cai de 3,50 para 2,55; 3,50 ÷ 2,55 = 1,37."
   - b) 10% a mais. ✘ "O desconto sai inteiro da margem, não do preço todo: a MC cai 27%. Faça 3,50 ÷ 2,55."
   - c) Não precisa vender mais: o cliente volta depois. ✘ "Pode até voltar, mas a conta do mês muda já. Calcule a MC com o preço novo."

### 3.6 Dinâmicas da Aula 03 (texto da folha impressa; o gabarito fica só no gabarito do professor)
**Dinâmica 1 · Custo ou despesa? Fixo ou variável?** (duplas ou trios, 12 minutos)
> Vocês são os ajudantes da Dona Rita no fechamento de dezembro. Recortem (ou numerem) as fichas e coloquem cada uma num dos quatro quadros: **custo variável**, **despesa variável**, **custo fixo** ou **despesa fixa**. Se acharem que a ficha **não é gasto do mês**, coloquem fora do quadro e escrevam por quê.
> Fichas: (1) mercadorias vendidas em dezembro, R$ 11.085; (2) frete do barco das compras, R$ 900; (3) sacolas e embalagens, R$ 150; (4) DAS do Simples sobre as vendas de dezembro, R$ 965; (5) aluguel do ponto, R$ 1.200; (6) energia e água, R$ 450; (7) internet e maquininha, R$ 300; (8) pró-labore da Dona Rita, R$ 1.500; (9) compra de mercadorias de dezembro, R$ 12.200; (10) saldo do caixa em 31/12, R$ 5.500; (11) um gasto do negócio de alguém do grupo (ou de um negócio da cidade); (12) outro gasto à escolha do grupo.
> Perguntas: a) Quanto somam os variáveis? E os fixos? b) Qual ficha deu mais discussão? Por quê? c) Usem a regra "se vender o dobro, esse gasto dobra?" em duas fichas e escrevam a resposta.
> Ao terminar, um membro de cada grupo diz em 1 minuto qual ficha foi a mais difícil.

**Dinâmica 2 · Preço justo** (duplas ou trios, 15 minutos; cada grupo recebe um produto; com 2 grupos, o 3º produto é feito por todos no telão)
> A Dona Rita quer conferir o preço de três produtos. Use: imposto 5%, despesas fixas 23% e lucro desejado 12% (percentuais sobre o preço de venda).
> Cartão A · Refrigerante 2 L: custo com frete R$ 6,00. O mercado do lado vende por R$ 9,50.
> Cartão B · Arroz 5 kg: custo com frete R$ 21,00. O mercado do lado vende por R$ 29,90.
> Cartão C · Panetone: custo com frete R$ 15,00. O mercado do lado vende por R$ 27,90.
> Tarefas: 1) Calculem o preço pelo markup divisor. 2) Calculem a margem de contribuição e o lucro por unidade se a Dona Rita vender pelo preço do vizinho. 3) Decidam: ela mantém o preço calculado, acompanha o vizinho ou faz outra coisa (por exemplo, negociar o custo com o fornecedor)? 4) Completem a frase: "Nós mudaríamos de ideia se…".
> Apresentação: 1 minuto por grupo, com o número que mais pesou na decisão.

### 3.7 Flashcards da Aula 03 (10)
1. **Custo** → gasto ligado ao produto vendido (a mercadoria, o frete dela).
2. **Despesa** → gasto para manter a loja funcionando (aluguel, internet, pró-labore).
3. **Variável** → acompanha as vendas: vende o dobro, gasta o dobro.
4. **Fixo** → igual vendendo muito ou pouco.
5. **CMV** → estoque do início + compras − estoque do fim.
6. **Margem de contribuição** → vendas − custos e despesas variáveis; é o que paga as fixas e forma o lucro.
7. **Markup** → quanto se põe em cima do **custo**.
8. **Margem** → quanto sobra em relação ao **preço**.
9. **Markup divisor** → preço = custo ÷ (1 − soma dos percentuais).
10. **Promoção** → o desconto sai da margem; calcule quanto vender a mais antes de dar.

### 3.8 Avaliação final da Aula 03 (4 questões)
1. *Uma loja tinha R$ 2.000 de estoque, comprou R$ 5.000 e terminou o mês com R$ 2.500. Qual o CMV?* a) **R$ 4.500** ✔ "2.000 + 5.000 − 2.500." b) R$ 5.000 ✘ "Isso é a compra; parte ficou no estoque." c) R$ 9.500 ✘ "O estoque do fim se subtrai, não se soma."
2. *O DAS do Simples é um percentual das vendas. Ele é…* a) **variável** ✔ "Vendeu mais, paga mais." b) fixo, porque é imposto ✘ "Ser imposto não define. O DAS do MEI tem valor fixo; o do Simples da ME acompanha o faturamento." c) não é gasto ✘ "É gasto do mês, mesmo pago no mês seguinte."
3. *Produto com custo de R$ 15,00 e percentuais somando 40%. Preço pelo divisor?* a) **R$ 25,00** ✔ "15 ÷ 0,60." b) R$ 21,00 ✘ "15 × 1,4 põe os 40% em cima do custo." c) R$ 37,50 ✘ "15 ÷ 0,40 divide pelos percentuais, não pelo que sobra (0,60)."
4. *Desconto de 40% no refrigerante (custo 6,00, preço 10,00, imposto 5%). O que acontece?* a) **Cada venda dá prejuízo de R$ 0,30: nenhum volume compensa** ✔ "6,00 − 6,00 − 0,30 = −0,30." b) Precisa vender 40% a mais ✘ "Com MC negativa, vender mais aumenta o prejuízo." c) Empata ✘ "Preço igual ao custo ainda paga imposto."

---

## 4. Aula 04 · Saúde financeira (17/12/2026)

### 4.1 Objetivos
1. Montar a **DRE gerencial** de dezembro e explicar cada linha.
2. Explicar por que o **lucro (3.450)** é diferente do aumento do **caixa (500)**.
3. Montar o **balanço simplificado** e ver o patrimônio líquido crescer com o lucro.
4. Calcular e interpretar o **ponto de equilíbrio** e a margem de segurança.
5. Calcular e interpretar **lucratividade, rentabilidade, liquidez e endividamento**, sem decidir por um número só.
6. Usar indicadores para **decidir** (vender a prazo ao Mercadinho?).

### 4.2 Roteiro 18h–22h
| Horário | Slides | DSDM | O que acontece |
|---|---|---|---|
| 18h00–18h20 | 1–4 | Diagnosticar | Capa, acesso, DSDM, "agora dá: quanto ela lucrou?" (palpites) |
| 18h20–19h00 | 5–7 | Diagnosticar | DRE linha a linha; lucro × caixa; **dinâmica 1** (12 min) |
| 19h00–19h40 | 8–10 | Simular | Balanço; ponto de equilíbrio; simulador do PE |
| 19h40–20h00 | 11 | Simular | Atividade 1 (quiz) |
| 20h00–20h15 | 12 | — | Intervalo |
| 20h15–21h00 | 13–16 | Decidir | Indicadores; leitura; simulador "E se…?"; atividade 2 (quiz) |
| 21h00–21h30 | 17–18 | Decidir | **Dinâmica 2** "Médico de empresas" (15 min); decisão do Mercadinho |
| 21h30–21h40 | 19 | Monitorar | Painel do mês |
| 21h40–22h00 | 20–22 | Monitorar | Avaliação, flashcards, encerramento |

### 4.3 Slides (22 na versão do professor; 18 na liberada)
1. **Capa** · "Aula 04 · Saúde financeira". "Lucro, patrimônio e sinais de alerta: o negócio está saudável?" Cliques: 0.
2. **[sp] Abra a aula no celular** · QR para `aula-04.html`. Cliques: 0.
3. **Roteiro DSDM** · Diagnosticar (DRE e balanço), Simular (ponto de equilíbrio), Decidir (indicadores e a venda ao Mercadinho), Monitorar (painel do mês). Cliques: 4.
4. **Agora dá: quanto a Dona Rita lucrou em dezembro?** · Os 4 números da Aula 01 (20.000, 12.000, 10.000, 8.000) (1); "Ontem: MC 6.900 e fixas 3.450" (1); pergunta "Qual o seu palpite?" (1). Cliques: 3.
5. **DRE gerencial de dezembro** · Tabela linha a linha: vendas 20.000 (1); − variáveis 13.100 com o detalhe (1); = MC 6.900 (34,5%) (1); − fixas 3.450 com o detalhe (1); **= lucro 3.450 (17,25%)** (1). Nota (1): "Simplificações: sem desgaste dos equipamentos e sem juros. Os impostos do Simples já estão no DAS." Nota (1): "Esquecer o pró-labore daria 4.950: lucro de mentira." Cliques: 7.
6. **Lucrou 3.450. Por que o caixa só subiu 500?** · Ponte linha a linha: lucro 3.450 (1); − 8.000 ainda não recebidos (1); − 1.115 que viraram estoque (1); + 5.200 de compras ainda não pagas (1); + 965 de DAS ainda não pago (1); = 500 (1). Nota (1): "Lucro e caixa medem coisas diferentes. Os dois importam." Cliques: 7.
7. **[sp] Dinâmica 1 · Monte a DRE com fichas** · Cronômetro 12 min (enunciado em 4.6). Cliques: 0.
8. **Balanço simplificado: o que a loja tem e o que deve** · Lado a lado 01/12 e 31/12. Cliques: caixa, a receber, estoque, equipamentos (4); fornecedores, DAS a pagar (2); PL 22.000 → 25.450 (1); nota (1): "O patrimônio cresceu 3.450: exatamente o lucro. Em 01/12: capital investido 15.000 + lucros guardados de antes 7.000 (hipótese)." Cliques: 8.
9. **Ponto de equilíbrio: quanto vender para não perder** · Fórmula (1); 3.450 ÷ 0,345 = **R$ 10.000 por mês** (1); margem de segurança de dezembro 50% (1); pergunta (1): "E se janeiro vender R$ 9.000?"; resposta (1): "prejuízo de R$ 345". Cliques: 5.
10. **Simulador · ponto de equilíbrio** · Entradas: vendas do mês (20.000), MC% (34,5), fixas (3.450). Saídas (3 cliques): PE; lucro ou prejuízo; margem de segurança; barra vendas × PE. Casos extremos: MC% ≤ 0 → "Com essa margem, nenhuma venda paga as fixas"; vendas 0; fixas 0. Cliques: 3.
11. **Atividade 1 · DRE, caixa e PE** (quiz, 3 questões). Cliques: 0.
12. **[sp] Intervalo** · "Volte pensando: dá para ter lucro e ficar sem dinheiro?" Cliques: 1.
13. **Quatro sinais de saúde** · Cartões um a um: lucratividade 17,25% (1); rentabilidade 15,68% no mês (1, com aviso: "dezembro é mês de Natal"); liquidez corrente 3,67 e imediata 0,89 (1); endividamento 19,5% (1). Cliques: 4.
14. **Liquidez de 3,67 e só R$ 685 no dia 25?** · Pergunta (visível). Cliques: "o dinheiro está no estoque (9.115) e no a receber (8.000)" (1); "liquidez imediata 0,89: o caixa de hoje não paga tudo o que vence em janeiro" (1); ligação com a Aula 02 (1); nota (1): "Indicador não decide sozinho: leia junto com as datas do fluxo de caixa." Cliques: 4.
15. **Simulador · E se…?** · Botões: nada muda; pagar hoje os fornecedores; Mercadinho paga hoje; empréstimo de curto prazo de 3.000; comprar 3.000 de estoque a prazo. Saídas (sem cliques depois de escolher): caixa, liquidez corrente, imediata, endividamento (tabela da seção 3.6 do gabarito). Pergunta da turma antes de cada botão: "qual indicador melhora e qual piora?" Cliques: 0.
16. **Atividade 2 · indicadores** (quiz, 3 questões). Cliques: 0.
17. **[sp] Dinâmica 2 · Médico de empresas** · Cronômetro 15 min (enunciado em 4.6). Cliques: 0.
18. **Decidir · O Mercadinho quer comprar mais R$ 3.000 a prazo** · Dados do Mercadinho (da dinâmica): prejuízo de 800, vende abaixo do PE, liquidez imediata 0,03, endividamento 81%. Ação (3 opções reveladas por clique): vender a prazo de novo / vender só à vista ou Pix / vender a prazo com entrada e limite de R$ 1.000. Indicador (3 opções): menor saldo previsto do caixa; total vendido ao Mercadinho; dias de atraso do Mercadinho. Feedback por escolha + campo "Eu mudaria de ideia se…". Sem resposta única. Cliques: 6.
19. **Monitorar · o painel do mês** · Cinco números (1 clique cada): vendas × PE; MC%; lucro; liquidez imediata; endividamento. Rotina (1): "no fechamento do mês, depois de contar o estoque". Cliques: 6.
20. **Avaliação final** (4 questões). Cliques: 0.
21. **Flashcards** (10). Cliques: 0.
22. **Encerramento** · Leve para casa (4 cliques): monte a DRE do seu mês; calcule o seu PE; olhe a liquidez imediata; "amanhã: planejar fevereiro". Cliques: 4.

### 4.4 Simuladores da Aula 04
| Slide | Simulador | Padrão | Casos extremos |
|---|---|---|---|
| 10 | Ponto de equilíbrio | vendas 20.000; MC 34,5%; fixas 3.450 → PE 10.000, lucro 3.450, segurança 50% | MC% ≤ 0; MC% > 100; vendas 0 (margem de segurança negativa); fixas 0 (PE 0) |
| 15 | E se…? | balanço de 31/12 | cada botão volta ao balanço base antes de aplicar; não acumula ações |
| 18 | Decisão | — | qualquer combinação de ação + indicador tem feedback |

### 4.5 Quizzes da Aula 04
**Atividade 1 · DRE, caixa e PE**
1. *Qual foi o lucro de dezembro do Comércio Nova Olinda?* a) **R$ 3.450** ✔ "MC 6.900 − fixas 3.450." b) R$ 4.950 ✘ "Faltou o pró-labore de 1.500: o trabalho da Dona Rita também custa." c) R$ 500 ✘ "500 é quanto o **caixa** subiu, não o lucro."
2. *Por que o lucro (3.450) é maior que o aumento do caixa (500)?* a) **Porque 8.000 ainda não entraram e 1.115 viraram estoque, enquanto 6.165 ainda não foram pagos** ✔ "3.450 − 8.000 − 1.115 + 6.165 = 500." b) Porque a Dona Rita gastou o lucro ✘ "A retirada de 1.500 já está na DRE como pró-labore. A diferença vem de prazos e estoque." c) Porque a DRE está errada ✘ "As duas contas estão certas: DRE é competência, caixa é data do dinheiro (Aula 02)."
3. *Com fixas de R$ 3.450 e MC de 34,5%, quanto a loja precisa vender por mês para não ter prejuízo?* a) **R$ 10.000** ✔ "3.450 ÷ 0,345." b) R$ 3.450 ✘ "Vendendo 3.450, sobram só 34,5% disso (1.190) para as fixas." c) R$ 5.652 ✘ "Esse é o PE sem o pró-labore: ilusão de que é fácil."

**Atividade 2 · indicadores**
1. *Liquidez imediata de 0,89 quer dizer…* a) **O dinheiro em caixa hoje paga 89% das dívidas de curto prazo** ✔ "5.500 ÷ 6.165. Falta caixa para pagar tudo de uma vez; o fluxo de caixa mostra quando." b) A loja vai quebrar ✘ "Não sozinho: ela tem 8.000 a receber e estoque. Liquidez corrente é 3,67." c) A loja lucrou 89% ✘ "Liquidez fala de pagar dívidas, não de lucro."
2. *Endividamento de 19,5% quer dizer…* a) **De tudo o que a loja tem, 19,5% é dinheiro de terceiros (fornecedores e imposto)** ✔ "6.165 ÷ 31.615." b) Ela deve 19,5% das vendas ✘ "A base é o ativo (o que ela tem), não as vendas." c) Ela pegou empréstimo ✘ "Não há empréstimo: a dívida é com fornecedores e o DAS."
3. *A rentabilidade de dezembro foi 15,68% no mês. O que é mais prudente concluir?* a) **Dezembro foi um mês forte; para comparar com outras aplicações, use a média de vários meses** ✔ "Lucro de Natal não se repete todo mês." b) Rende sempre 15,68% ao mês ✘ "Um mês não é tendência." c) Rentabilidade é igual a lucratividade ✘ "Lucratividade divide pelas vendas (17,25%); rentabilidade, pelo patrimônio (15,68%)."

### 4.6 Dinâmicas da Aula 04 (texto da folha impressa)
**Dinâmica 1 · Monte a DRE com fichas** (duplas ou trios, 12 minutos)
> A contadora deixou as fichas de dezembro da Dona Rita misturadas. Montem a DRE gerencial na ordem: **vendas → (−) custos e despesas variáveis → (=) margem de contribuição → (−) despesas fixas → (=) lucro**. Algumas fichas **não entram na DRE**: separem e digam onde elas aparecem (no caixa? no balanço?).
> Fichas: vendas de dezembro R$ 20.000; mercadorias vendidas R$ 11.085; frete R$ 900; embalagens R$ 150; DAS de dezembro R$ 965; aluguel R$ 1.200; energia e água R$ 450; internet e maquininha R$ 300; pró-labore R$ 1.500; recebimento do Mercadinho em 07/01 R$ 3.000; pagamento do boleto do Rio Negro em 05/01 R$ 3.200; saldo do caixa em 31/12 R$ 5.500; estoque em 31/12 R$ 9.115.
> Perguntas: a) Quanto deu a margem de contribuição? E o lucro? b) Quais fichas ficaram de fora e por quê? c) Se a Dona Rita não contasse o pró-labore, o que mudaria na decisão dela?

**Dinâmica 2 · Médico de empresas** (duplas ou trios, 15 minutos; um negócio por grupo; com 2 grupos, o 3º é feito no telão)
> Vocês são "médicos de empresas". Cada grupo recebe a ficha de um negócio fictício da cidade (um mês). Calculem: **lucratividade**, **ponto de equilíbrio**, **liquidez corrente**, **liquidez imediata** e **endividamento**. Depois deem o diagnóstico em uma frase e **uma** recomendação.
> Ficha A · Açaí da Praça: vendas 7.000; custos variáveis 3.500; despesas fixas (com a retirada do dono) 2.800. Caixa 300; estoque 200; nada a receber; equipamentos 7.000. Deve 4.400 para pagar nos próximos 12 meses (fornecedor e parcelas) e mais 1.600 depois disso.
> Ficha B · Ateliê da Costureira: vendas 4.000; custos variáveis 800; despesas fixas (com a retirada da dona) 2.900. Caixa 2.500; a receber 500; tecidos em estoque 1.000; máquinas 4.000. Deve 200 ao fornecedor.
> Ficha C · Mercadinho São José: vendas 30.000; custos variáveis 22.500; despesas fixas 8.300. Caixa 500; a receber 4.000; estoque 15.000; equipamentos 10.000. Deve 18.000 nos próximos 12 meses (inclusive fornecedores) e mais 6.000 depois disso.
> Pergunta final para todos: "Se vocês fossem a Dona Rita, venderiam a prazo para esse negócio? Por quê?"

### 4.7 Flashcards da Aula 04 (10)
1. **DRE** → mostra se o mês deu lucro ou prejuízo (por competência).
2. **Lucro × caixa** → lucro é resultado; caixa é dinheiro disponível. Prazos e estoque separam os dois.
3. **Balanço** → o que a empresa tem (ativo), o que deve (passivo) e o que é do dono (patrimônio líquido).
4. **Patrimônio líquido** → ativo − passivo; cresce com o lucro que fica no negócio.
5. **Ponto de equilíbrio** → despesas fixas ÷ MC%.
6. **Margem de segurança** → quanto as vendas podem cair antes do prejuízo.
7. **Lucratividade** → lucro ÷ vendas.
8. **Rentabilidade** → lucro ÷ patrimônio líquido.
9. **Liquidez** → corrente: (caixa + a receber + estoque) ÷ dívidas de curto prazo; imediata: só o caixa.
10. **Endividamento** → passivo ÷ ativo: quanto do negócio é financiado por terceiros.

### 4.8 Avaliação final da Aula 04 (4 questões)
1. *Lucratividade de dezembro?* a) **17,25%** ✔ "3.450 ÷ 20.000." b) 34,5% ✘ "Essa é a MC%; ainda faltam as fixas." c) 15,68% ✘ "Essa é a rentabilidade (÷ patrimônio)."
2. *Patrimônio líquido em 31/12?* a) **R$ 25.450** ✔ "31.615 − 6.165." b) R$ 31.615 ✘ "Esse é o ativo; falta tirar o que deve." c) R$ 5.500 ✘ "Esse é só o caixa."
3. *Se as vendas de um mês ficarem em R$ 12.000 (mesma MC e fixas), o resultado é…* a) **lucro de R$ 690** ✔ "12.000 × 0,345 − 3.450." b) prejuízo, porque caiu muito ✘ "12.000 ainda está acima do PE (10.000)." c) lucro de R$ 4.140 ✘ "4.140 é a MC; tire as fixas."
4. *O Mercadinho tem PE de R$ 33.200 e vende R$ 30.000. O que isso indica?* a) **Ele vende abaixo do ponto de equilíbrio e está no prejuízo** ✔ "Prejuízo de 800 no mês: risco para quem vende a prazo para ele." b) Que está quase lucrando muito ✘ "Abaixo do PE, cada mês aumenta o buraco." c) Nada, PE não importa ✘ "PE mostra o mínimo de vendas para não perder."

---

## 5. Aula 05 · Planejamento (18/12/2026)

### 5.1 Objetivos
1. Escrever **metas** claras (o quê, quanto, até quando, como medir).
2. Montar o **orçamento** de um mês e ler **cenários** (pessimista, base, otimista).
3. Diferenciar **juros simples e compostos** e comparar ofertas de crédito pelo **CET**.
4. Descobrir **juros embutidos** no "sem juros".
5. Simular uma **reserva** e um **investimento de expansão**, com retorno e efeito no caixa.
5b. Entender o **split payment** da Reforma Tributária (IBS/CBS): o que já é certo, o que está em definição e o efeito no capital de giro.
6. Fazer o **plano de ação individual** e levar o **caderno** do curso.

### 5.2 Roteiro 18h–22h
| Horário | Slides | DSDM | O que acontece |
|---|---|---|---|
| 18h00–18h20 | 1–4 | Diagnosticar | Capa, acesso, DSDM, "dezembro foi bom; e fevereiro?" |
| 18h20–19h00 | 5–7 | Simular | Metas; orçamento de fevereiro; simulador de cenários |
| 19h00–19h40 | 8–10 | Simular | Juros simples × compostos; parcelas e CET; simulador de crédito |
| 19h40–20h00 | 11–12 | Decidir | **Dinâmica 1** "Qual crédito?" (12 min); atividade 1 (quiz) |
| 20h00–20h15 | 13 | — | Intervalo |
| 20h15–21h10 | 14–19 | Simular e Decidir | Reserva; **split payment** (explicação e simulador); expositor em cenários; decisão; atividade 2 (quiz, 4 questões) |
| 21h10–21h35 | 20–21 | Decidir | **Dinâmica 2** "Três cenários, um plano" (15 min); plano de ação individual |
| 21h35–21h45 | 22 | Monitorar | Previsto × realizado |
| 21h45–22h00 | 23–25 | Monitorar | Avaliação, flashcards, caderno e encerramento do curso |

### 5.3 Slides (25 na versão do professor; 21 na liberada; split payment acrescentado em 15/12/2026)
1. **Capa** · "Aula 05 · Planejamento". "Planejar não é adivinhar: é decidir antes, com números." Cliques: 0.
2. **[sp] Abra a aula no celular** · QR para `aula-05.html`. Cliques: 0.
3. **Roteiro DSDM** · Diagnosticar (onde estamos), Simular (orçamento, crédito, cenários), Decidir (expositor e plano), Monitorar (previsto × realizado). Cliques: 4.
4. **Dezembro foi bom. E fevereiro?** · Cartões (1 clique cada): lucro de dezembro 3.450 (Natal); PE 10.000; falta de capital de giro 3.250 (Aula 02); menor saldo de janeiro 685 (Aula 02). Pergunta (1): "O que a Dona Rita precisa decidir antes de fevereiro?" Cliques: 5.
5. **Meta boa × meta vaga** · "Vender mais" (1) × "Vender R$ 16.000 em fevereiro de 2027, mantendo a MC em 34,5%, conferindo toda segunda" (1). Checklist (1): o quê, quanto, até quando, como medir. Cliques: 3.
6. **Orçamento de fevereiro** · Tabela: vendas 15.000 (1); variáveis 65,5% = 9.825 (1); MC 5.175 (1); fixas 3.450 (1); lucro 1.725 (1). Nota (1): "Cada R$ 1.000 a mais de vendas = R$ 345 a mais de lucro. Orçamento é competência; o fluxo de caixa da Aula 02 é a data do dinheiro." Cliques: 6.
7. **Simulador · cenários** · Três campos de vendas (12.000 / 15.000 / 18.000) e o campo meta (16.000). Saídas (3 cliques): lucro de cada cenário (690 / 1.725 / 2.760) e quanto falta para a meta. Casos extremos: cenário abaixo do PE (mostra prejuízo); pessimista maior que otimista (aviso). Cliques: 3.
8. **Juros simples × compostos** · `exemplo fictício`: R$ 6.000 a 3% ao mês por 12 meses. Cliques: simples 2.160 (1); compostos 2.554,57 (1); "juros sobre juros" em uma frase (1); 3% ao mês = 42,58% ao ano, não 36% (1). Cliques: 4.
9. **Parcela, juros e CET** · Cliques: 12 parcelas de 602,77 (1); total 7.233,24, juros 1.233,24 (1); tarifa 200 + IOF 100 (`exemplo fictício`) → recebe 5.700 (1); **CET 58,29% ao ano** (1); nota (1): "O banco tem de informar o CET antes de você assinar (Res. CMN 4.881/2020). Compare ofertas pelo CET." Cliques: 5.
10. **Simulador · crédito** · Entradas: valor, taxa ao mês, número de parcelas, custos na liberação. Saídas (3 cliques): parcela; total pago e juros; CET ao ano (fórmula oficial por dias). Casos extremos: taxa 0 (parcela = valor ÷ n; CET só pelos custos); custos ≥ valor (aviso); 1 parcela. Cliques: 3.
11. **[sp] Dinâmica 1 · Qual crédito escolher?** · Cronômetro 12 min (5.6). Cliques: 0.
12. **Atividade 1 · juros e crédito** (quiz, 3 questões). Cliques: 0.
13. **[sp] Intervalo** · "Volte pensando: vale a pena pegar dinheiro emprestado para crescer?" Cliques: 1.
14. **Simulador · reserva de capital de giro** · Meta 3.250 (a falta da Aula 02). Entradas: depósito por mês (500), rendimento ao mês (0,6%). Saídas (2 cliques): mês em que chega na meta (7º); saldo (3.563,63). Nota (1): "Em prazo curto, quem faz a reserva crescer é o depósito. Guardar rende ~0,6% ao mês; pegar emprestado custa 3% ao mês (exemplo fictício)." Nota com fonte (sem clique): poupança = 0,5% ao mês + TR quando a Selic passa de 8,5% ao ano; Selic em 13,75% ao ano (BCB, 14/12/2026). Cliques: 3.
15. **Split payment: o imposto sai na hora** · Três cartões (1 clique cada): como funciona (o banco/maquininha/Pix separa o IBS e a CBS na liquidação e manda ao governo; a empresa recebe o líquido · LC 214/2025, art. 31); já é certo (está na lei; entra aos poucos, em pelo menos duas etapas · Res. CGIBS 6/2026, art. 33; 1ª etapa prevista só entre empresas, por Pix, boleto e transferência, opcional · manual preliminar do CGIBS, jun/2026); em definição (sem data oficial para todos; consumidor final e cartão em etapa posterior). Nota (1): Simples "puro" continua com IBS/CBS no DAS; quem optar pelo regime regular (híbrido) segue as regras gerais; próxima janela em março de 2027, para o 2º semestre; decidir com o contador. Nota (1): o imposto pago no mês seguinte é capital de giro emprestado sem perceber; com o split, a folga some. Rodapé (sem clique): fontes e "situação em 15/12/2026". Cliques: 5.
16. **Simulador · split payment** · `hipótese` de ensino. Entradas: vendas do mês (15.000), imposto retido % (10, hipótese, não é alíquota real), prazo para receber em dias (0). Hoje (hipótese do caso, como o DAS): imposto pago no dia 20 do mês seguinte = em média 35 dias depois da venda. Saídas (3 cliques): cai na conta 13.500 (hoje 15.000); capital de giro a mais 1.750 (1.500 × 35 ÷ 30); boleto do dia 20 some (hoje 1.500). Nota (1): a falta de 3.250 da Aula 02 vai para 5.000. Casos: prazo 30 → +250; 35 → nada muda; 60 → alívio de 1.250; 0% ou vendas 0 → nada muda; vendas > R$ 1 bilhão, % > 50 ou prazo fora de 0–180 → aviso. Cliques: 4.
17. **Simulador · expositor de bebidas em três cenários** · `exemplo fictício`: expositor de R$ 6.000; energia +150/mês. Entradas: vendas a mais (1.000 / 2.000 / 3.000), forma de pagar (empréstimo 12 × 602,77; loja 10 × 600; à vista 5.400 depois de juntar 9 meses). Saídas (3 cliques): MC extra; sobra por mês com a parcela; meses para o retorno. Nota (1): "Pedir o expositor emprestado à distribuidora (comodato) também é uma opção: depende do fornecedor." Cliques: 4.
18. **Decidir · compra ou não o expositor?** · Escolha (3 cliques revelam as opções): comprar agora com o empréstimo / comprar agora com a loja / juntar e comprar à vista / não comprar e pedir em comodato. Indicador (opções): sobra de caixa por mês; vendas de bebidas geladas por semana; total de juros pagos. Feedback por escolha (seção 5.5) + "Eu mudaria de ideia se…". Sem resposta única. Cliques: 3.
19. **Atividade 2 · orçamento, reserva e split payment** (quiz, 4 questões). Cliques: 0.
20. **[sp] Dinâmica 2 · Três cenários, um plano** · Cronômetro 15 min (5.6). Cliques: 0.
21. **Meu plano de ação** · Formulário individual (fica só no aparelho): meta (o quê, quanto, até quando); 3 ações (o quê, quando, quanto custa); indicador para acompanhar; dia da revisão. Pode ser sobre o próprio negócio, um negócio da família ou uma ideia. Botão "Ver como vai sair impresso". Cliques: 0.
22. **Monitorar · previsto × realizado** · Tabela de fevereiro: orçado 15.000 → 1.725; realizado (fictício) 14.200 → 1.449 (1); desvio −276 = 800 × 0,345 (1); pergunta (1): "O que a Dona Rita faz na semana seguinte?"; rotina (1): "toda segunda: atualizar o fluxo; todo fim de mês: DRE, PE e indicadores". Cliques: 4.
23. **Avaliação final** (4 questões). Cliques: 0.
24. **Flashcards** (13, dos cinco encontros). Cliques: 0.
25. **Meu caderno e encerramento do curso** · Botões "Imprimir ou salvar PDF do meu caderno" e "Baixar a planilha do caderno". Os 4 passos do DSDM um a um (4 cliques). Cliques: 4.

### 5.4 Simuladores da Aula 05
| Slide | Simulador | Padrão | Casos extremos |
|---|---|---|---|
| 7 | Cenários | 12.000 / 15.000 / 18.000; meta 16.000 | abaixo do PE; ordem trocada; campo vazio |
| 10 | Crédito (Price + CET por dias) | 6.000; 3% a.m.; 12×; custos 300 | taxa 0; custos ≥ valor; 1 parcela; 60 parcelas |
| 14 | Reserva | 500/mês; 0,6% a.m.; meta 3.250 | depósito 0 ("nunca chega"); meta 0; rendimento 0 |
| 16 | Split payment (hipótese) | 15.000; 10%; 0 dias | prazo 30/35/60 (+250 / 0 / alívio 1.250); 0%; vendas 0; vendas > 1 bilhão; % > 50; prazo fora de 0–180 ou quebrado |
| 17 | Expositor | +2.000; empréstimo | sobra ≤ 0 → "não se paga"; cenário pessimista com empréstimo (−407,77/mês) |

### 5.5 Quizzes e decisão da Aula 05
**Atividade 1 · juros e crédito** (`exemplo fictício`)
1. *R$ 6.000 a 3% ao mês, juros compostos, sem pagar nada por 12 meses. Quanto se deve no fim?* a) **R$ 8.554,57** ✔ "6.000 × 1,03¹²: juros sobre juros." b) R$ 8.160,00 ✘ "Isso é juros simples (6.000 × 0,03 × 12)." c) R$ 6.180,00 ✘ "Isso é um mês só de juros."
2. *Duas ofertas de empréstimo com a mesma parcela. Qual número comparar?* a) **O CET** ✔ "O CET soma juros, tarifas, impostos e seguros. O banco tem de informar antes de contratar." b) Só a taxa de juros ✘ "Tarifas e IOF ficam de fora da taxa: o CET mostra o custo inteiro." c) Só a parcela ✘ "Parcela igual com prazo maior custa mais."
3. *Expositor: R$ 5.400 à vista ou 10 × R$ 600 "sem juros". O que é verdade?* a) **O parcelado tem juros embutidos de cerca de 2% ao mês** ✔ "Quem parcela paga R$ 600 a mais; a taxa que iguala é 1,96% ao mês." b) Tanto faz, é sem juros ✘ "Se o à vista tem desconto, o 'sem juros' tem juros." c) À vista é sempre melhor ✘ "Só se o dinheiro existir sem faltar para o capital de giro."

**Atividade 2 · orçamento, reserva e split payment**
1. *Orçamento de fevereiro: vendas de R$ 15.000, MC 34,5%, fixas 3.450. Lucro previsto?* a) **R$ 1.725** ✔ b) R$ 5.175 ✘ "Essa é a MC: faltam as fixas." c) R$ 11.550 ✘ "Isso tira só as fixas das vendas; os variáveis também saem."
2. *Fevereiro vendeu R$ 14.200 em vez de 15.000. Quanto o lucro fica abaixo do orçado?* a) **R$ 276** ✔ "800 × 0,345." b) R$ 800 ✘ "As vendas caíram 800; o lucro cai só a MC dessas vendas." c) R$ 1.449 ✘ "1.449 é o lucro realizado, não a diferença."
3. *Guardando R$ 500 por mês a 0,6% ao mês, em que mês a reserva passa de R$ 3.250?* a) **No 7º** ✔ "No 6º mês: 3.045,36; no 7º: 3.563,63." b) No 2º ✘ "Rendimento de 0,6% não multiplica o dinheiro." c) No 12º ✘ "Some os depósitos: 7 × 500 já passa de 3.250."
4. *Split payment, hipótese de ensino: R$ 15.000 de vendas por mês, 10% retido, tudo recebido na hora. O imposto do mês continua R$ 1.500. Por que o caixa aperta?* a) **Porque o imposto sai na hora e some a folga de R$ 1.750 que hoje ajuda no giro** ✔ "1.500 × 35 dias ÷ 30 = 1.750. Imposto igual, data diferente: a falta de R$ 3.250 iria para R$ 5.000." b) Não aperta: o imposto é o mesmo ✘ "O total é o mesmo, mas a data muda. Hoje os R$ 1.500 ficam, em média, 35 dias no caixa." c) Porque o banco passa a cobrar uma tarifa para separar o imposto ✘ "O split não é tarifa: o banco ou a maquininha só separa o IBS e a CBS e repassa ao governo." (No site, a certa é a alternativa c.)

**Decisão do expositor (feedback por escolha):**
- Empréstimo agora: "No cenário base, o expositor se paga em cerca de 11 meses, mas a parcela de 602,77 deixa o caixa −62,77 por mês durante 1 ano. No pessimista, −407,77 por mês. Precisa da reserva antes."
- Loja 10 × 600: "Juros embutidos de 1,96% ao mês, menores que o empréstimo do exemplo. O caixa fica −60 por mês no cenário base."
- Juntar e comprar à vista: "Sem juros e com desconto, mas leva cerca de 9 meses guardando 600 e adia o ganho extra."
- Comodato: "Sem custo de compra, mas depende da distribuidora e costuma exigir vender a marca dela."
- Indicadores: sobra de caixa por mês (bom: mostra o aperto); vendas de bebidas geladas por semana (bom: confere o cenário); total de juros (útil, mas sozinho não diz se o investimento se paga).

### 5.6 Dinâmicas da Aula 05 (texto da folha impressa)
**Dinâmica 1 · Qual crédito escolher?** (duplas ou trios, 12 minutos) `exemplo fictício`
> A Dona Rita precisa de R$ 6.000 para o expositor de bebidas. Ela recebeu três ofertas:
> Oferta 1 · Banco: 12 parcelas de R$ 602,77; juros de 3% ao mês; tarifa de R$ 200 e IOF de R$ 100 descontados na hora (ela recebe R$ 5.700). CET informado: 58,29% ao ano.
> Oferta 2 · Loja do expositor: 10 parcelas de R$ 600 "sem juros", ou R$ 5.400 à vista.
> Oferta 3 · Cheque especial da conta da loja: 8% ao mês (pagar quando puder).
> Tarefas: 1) Quanto ela paga no total em cada oferta (na 3, se pagar tudo depois de 6 meses: 6.000 × 1,08⁶)? 2) Qual tem juros escondidos? 3) Qual vocês escolheriam e por quê? 4) "Nós mudaríamos de ideia se…".

**Dinâmica 2 · Três cenários, um plano** (duplas ou trios, 15 minutos; com 2 grupos, o cenário base é feito por todos)
> Cada grupo recebe um cenário para fevereiro da Dona Rita.
> Pessimista: vendas de R$ 12.000; o Mercadinho atrasou de novo.
> Base: vendas de R$ 15.000; tudo como planejado.
> Otimista: vendas de R$ 18.000; o expositor chegou em comodato.
> Tarefas: 1) Calculem o lucro do cenário (MC 34,5%; fixas R$ 3.450). 2) Escrevam **uma meta** com o quê, quanto, até quando e como medir. 3) Escolham **duas ações** com data e custo. 4) Escolham **um indicador** para acompanhar toda semana. 5) Apresentem em 1 minuto.

### 5.7 Flashcards da Aula 05 (13, revisão do curso)
1. **DSDM** → Diagnosticar, Simular, Decidir, Monitorar.
2. **Caixa × lucro** → dinheiro disponível × resultado do período.
3. **Fluxo de caixa** → saldo anterior + entradas − saídas, por data; olhe o menor saldo.
4. **Margem de contribuição** → o que sobra de cada venda para as fixas e o lucro.
5. **Ponto de equilíbrio** → fixas ÷ MC%.
6. **Meta** → o quê, quanto, até quando e como medir.
7. **Orçamento** → o resultado que se espera do mês, antes de ele acontecer.
8. **Juros compostos** → juros sobre juros.
9. **CET** → o custo total do crédito, com juros, tarifas, impostos e seguros, em % ao ano.
10. **"Sem juros"** → compare com o preço à vista.
11. **Reserva** → dinheiro guardado para o capital de giro; cresce pelo depósito.
12. **Split payment** → o banco ou a maquininha separa o IBS e a CBS na hora do pagamento: entra o valor líquido e some a folga do imposto no caixa.
13. **Previsto × realizado** → o desvio mostra onde agir.

### 5.8 Avaliação final da Aula 05 (4 questões)
1. *Com MC de 34,5%, cada R$ 1.000 a mais de vendas aumenta o lucro em…* a) **R$ 345** ✔ b) R$ 1.000 ✘ "Os variáveis também sobem." c) R$ 655 ✘ "655 é o variável (65,5%)."
2. *No cenário base, comprar o expositor com o empréstimo deixa o caixa em −R$ 62,77 por mês durante 12 meses. O que isso indica?* a) **O investimento pode se pagar, mas aperta o caixa: precisa de reserva ou prazo maior** ✔ b) Que o expositor dá prejuízo ✘ "O lucro extra é positivo (540/mês antes da parcela); o problema é o caixa." c) Nada ✘ "Caixa negativo todo mês exige planejamento."
3. *Qual destas é uma meta bem escrita?* a) **"Juntar R$ 3.250 de reserva até julho de 2027, guardando R$ 500 todo dia 5 e conferindo o saldo toda segunda"** ✔ b) "Ganhar mais dinheiro" ✘ "Falta quanto, até quando e como medir." c) "Vender bem no ano que vem" ✘ "Vaga: não dá para saber se cumpriu."
4. *Com a Selic acima de 8,5% ao ano, quanto rende a poupança por mês, pela regra da lei?* a) **0,5% ao mês mais a TR** ✔ "Lei 8.177/1991, art. 12 (redação da Lei 12.703/2012)." b) 100% da Selic ✘ "Esse não é o rendimento da poupança." c) 70% da Selic ✘ "Os 70% valem quando a Selic está em 8,5% ao ano ou menos."

---

## 6. Ids das atividades, impressão e roteiro
| Aula | Id | O quê | Onde fica |
|---|---|---|---|
| 03 | `a3q1`, `a3q2`, `a3aval` | quizzes 1, 2 e avaliação | `ges2-a03-progresso-<id>` |
| 03 | `a3din1`, `a3din2` | dinâmicas (papel) | folha impressa |
| 04 | `a4q1`, `a4q2`, `a4aval`, `a4dec` | quizzes, avaliação, decisão do Mercadinho | `ges2-a04-progresso-<id>` |
| 04 | `a4din1`, `a4din2` | dinâmicas | folha impressa |
| 05 | `a5q1`, `a5q2`, `a5aval`, `a5dec`, `a5plano` | quizzes, avaliação, decisão do expositor, plano de ação | `ges2-a05-progresso-<id>` |
| 05 | `a5din1`, `a5din2` | dinâmicas | folha impressa |
Os ids **não** entram no Apps Script agora (não há gravação na planilha). Se um dia gravarem, precisam entrar na lista `ATIVIDADES` do backend no mesmo deployment, antes da aula.

**Impressão (por aula, depois do OK):** as duas folhas de dinâmica (sem gabarito), a folha "Leve para casa" e o gabarito do professor (separado). **Roteiro do professor:** um por aula, no formato de `roteiro-aula02.md` (slide, horário, cliques), renumerado depois de publicar.

---

## 7. Pendências e dúvidas para o Luciano
**Decisões que pedem OK:**
1. Aprovar os **dados novos do caso** (estoque 8.000/9.115, compras de dezembro 12.200, pró-labore como despesa fixa, equipamentos 9.000, nada a pagar/receber em 01/12).
2. Aprovar o mecanismo `aulas-liberadas.json` e o `?prof` **sem senha** nas Aulas 03–05.
3. Texto proposto para o `AGENTS.md` (regra 2): "lucro calculado **só com os dados das Aulas 01–02** do Comércio Nova Olinda (proibido: dados insuficientes); a partir da Aula 03, o lucro usa os dados de `docs/gabarito-aulas-03-05.md`".
4. Texto proposto para `ACCEPTANCE_CRITERIA.md`: "Vale para toda aula liberada aos alunos: Aula 01 pelo CONFIG `completo` = SIM; Aulas 02–05 pela lista `aulas-liberadas.json`."
5. Quizzes **ficam** na versão liberada (eu recomendo); a regra atual não fala de quizzes sem QR.
6. Tamanho real da turma (as dinâmicas têm 3 cartões e funcionam com 2 ou 3 grupos).

**Dúvidas financeiras ou jurídicas não resolvidas (não viram conteúdo afirmativo):**
1. **Pró-labore de R$ 1.500 abaixo do salário mínimo de 2026 (R$ 1.621).** Vem da Aula 01. A base mínima de contribuição ao INSS de quem recebe pró-labore pode ser o salário mínimo: **não conferi a lei**. Sugestão: conferir com o contador; se for o caso, mudar para R$ 1.621 numa revisão de todas as aulas (mudaria fixas, PE e lucro).
2. **IOF e imposto de renda sobre aplicações:** existem fora do DAS (LC 123, art. 13, § 1º, I e V), mas as alíquotas atuais **não foram conferidas**. Por isso, IOF aparece como valor fictício e não se ensina alíquota.
3. **Poupança de empresa:** a regra de rendimento (0,5% + TR) vale para os depósitos de poupança; o crédito para empresas é trimestral (Lei 8.177, art. 12, § 2º e § 4º) e há imposto de renda para pessoa jurídica. O simulador de reserva usa "0,6% ao mês, exemplo" e diz "antes de impostos".
4. **Agenda de janeiro sem o pró-labore:** a agenda das Aulas 01–02 não inclui os R$ 1.500 do dia 5 nem as vendas e compras de janeiro. Se o pró-labore for pago em 05/01 sem nenhuma venda à vista no mês, o menor saldo do dia 25 passa de 685 para −815. Na Aula 05, isso pode virar gancho ("e o pró-labore de janeiro?"). Não mexi nas Aulas 01–02.
5. **DAS de novembro:** a lista de pagamentos de dezembro (Aula 01) não tem DAS. A hipótese "nada a pagar em 01/12" supõe que ele foi pago em novembro.
6. **Res. CMN 4.881/2020:** texto lido no site do BCB em 14/12/2026; não verifiquei se houve norma posterior que a alterou.
7. Os **números internos das personas** (Açaí, Costureira, Mercadinho) são novos e fictícios; a Aula 01 só tinha o faturamento mensal delas.
8. **Gravação na planilha** das Aulas 02–05 (abas CUSTOS, DRE, PLANO_ACAO etc.) continua desligada; exige mudar o Apps Script e aprovação.
