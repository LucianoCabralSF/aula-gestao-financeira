# Gabarito comentado e memória de cálculo · Aulas 03, 04 e 05 (valores fictícios)

Comércio Nova Olinda, da Dona Rita. **Todos os valores são fictícios.** Taxas de juros, tarifas, IOF e rendimentos são **exemplos fictícios**, a não ser onde há fonte oficial citada (ver `fontes-oficiais.md`, seção "Aulas 03 a 05").

**Conferência:** todas as contas abaixo foram feitas duas vezes, por dois caminhos diferentes:
1. `node testes/conferencia-aulas-03-05.mjs` (Node, contas em centavos inteiros; sai com erro se algum número não bater). Resultado completo colado no fim deste arquivo.
2. Um segundo cálculo independente em Python (frações exatas para CMV, MC, PE e indicadores; mesma fórmula do CET por outro código). Os dois deram os mesmos números.

---

## 0. O que já existia (Aulas 01 e 02) e não muda
| Item | Valor |
|---|---|
| Saldo inicial do caixa (01/12) | R$ 5.000 |
| Vendas de dezembro (faturamento) | R$ 20.000 |
| Recebido em dezembro | R$ 12.000 (9.000 à vista/Pix + 3.000 débito) |
| Pago em dezembro | R$ 10.000 (mercadorias 7.000, aluguel 1.200, frete 900, energia/água 450, internet/maquininha 300, embalagens 150) |
| Retirada da dona | R$ 1.500 |
| Saldo final (31/12) | 5.000 + 12.000 − 10.000 − 1.500 = **R$ 5.500** |
| A receber | R$ 8.000 (maquininha 5.000 em 30/01 + Mercadinho 3.000 em 07/01) |
| A pagar em janeiro (agenda da Aula 01) | Rio Negro 3.200 (pedido de bebidas de dezembro), aluguel 1.200, energia 450, DAS 965 (fictício), Atacado Madeira 2.000 (nota de compra a prazo) |

**Por que esses dados não bastavam para o lucro** (já dito no slide 31 da Aula 01): faltava saber quanto custou a mercadoria que foi **vendida** (parte do que foi comprado ficou na prateleira), o estoque do começo e do fim do mês e as despesas de dezembro pagas só em janeiro.

## 1. Dados novos introduzidos na Aula 03 (decisões deste plano)
| Dado novo | Valor | Como explicar ao aluno |
|---|---|---|
| Estoque em 01/12 (contagem) | **R$ 8.000** | "A Dona Rita contou a prateleira no primeiro dia do mês." |
| Estoque em 31/12 (contagem) | **R$ 9.115** | "E contou de novo no último dia." (número quebrado de propósito: contagem real não dá número redondo) |
| Compras de mercadorias de dezembro | 7.000 (pagas) + 3.200 (Rio Negro, boleto 05/01) + 2.000 (Atacado Madeira, 25/01) = **R$ 12.200** | As duas compras a prazo **já estavam** na agenda de janeiro da Aula 01. Decisão: a nota do Atacado Madeira é de compra feita em dezembro. |
| DAS de dezembro | **R$ 965** (vence 20/01) | Já estava na agenda. É o imposto **sobre as vendas de dezembro**: despesa de dezembro (competência), paga em janeiro (caixa). 965 ÷ 20.000 = 4,825% das vendas. Continua "valor fictício informado pela contabilidade". |
| Pró-labore | **R$ 1.500 por mês** | A retirada de dezembro passa a ser o pró-labore combinado (glossário da Aula 01: "R$ 1.500 por mês, todo dia 5"). É despesa fixa na DRE gerencial. |
| Equipamentos (freezer e prateleiras) | **R$ 9.000** (valor de compra) | Parte dos R$ 15.000 de capital investido (glossário da Aula 01). Sem depreciação (simplificação declarada). |
| Contas antigas em 01/12 | **nenhuma** a pagar ou a receber | Hipótese do caso: o que era de novembro já tinha sido acertado em novembro. |
| Taxas de cartão de dezembro | já estão na mensalidade "internet/maquininha" (R$ 300) | Os R$ 5.000 do crédito chegam inteiros em 30/01, como na agenda. Os percentuais da Aula 02 (1,5%, 3,5%) eram hipóteses do simulador para vendas novas. |
| Frete | custo variável do mês (R$ 900) | Simplificação: o frete do barco entra como custo variável de dezembro, não no valor do estoque. |

## 2. Aula 03 · Custos e preços
### 2.1 Custo das mercadorias vendidas (CMV)
CMV = estoque inicial + compras − estoque final = 8.000 + 12.200 − 9.115 = **R$ 11.085**.
O estoque subiu 9.115 − 8.000 = **R$ 1.115**: dinheiro que virou mercadoria parada na prateleira.

### 2.2 Classificação de dezembro (gabarito da dinâmica 1 e do slide 9)
| Item | Valor | Classificação | Por quê |
|---|---|---|---|
| Mercadoria vendida (CMV) | 11.085 | custo variável | vender o dobro → dobra |
| Frete do barco | 900 | custo variável | acompanha as compras para vender |
| Embalagens (sacolas) | 150 | despesa variável | acompanha cada venda |
| DAS do Simples | 965 | despesa variável (imposto sobre vendas) | é um percentual das vendas |
| Aluguel | 1.200 | despesa fixa | igual vendendo muito ou pouco |
| Energia e água | 450 | despesa fixa | varia um pouco, mas não acompanha as vendas |
| Internet e maquininha | 300 | despesa fixa | mensalidade |
| Pró-labore | 1.500 | despesa fixa | salário combinado da dona |
| **Custos e despesas variáveis** | **13.100** | 65,5% das vendas | 11.085 + 900 + 150 + 965 |
| **Despesas fixas** | **3.450** | | 1.200 + 450 + 300 + 1.500 |

Não entram: a **compra** de 12.200 (o que entra é o CMV, 11.085); o **saldo de caixa**; os **recebimentos** de janeiro (são caixa, não custo).

### 2.3 Margem de contribuição (MC)
MC = vendas − variáveis = 20.000 − 13.100 = **R$ 6.900**. MC% = 6.900 ÷ 20.000 = **34,5%** (de cada R$ 100 vendidos, R$ 34,50 sobram para pagar as fixas e formar o lucro).
Conferência pelos percentuais: CMV 55,425% + frete 4,5% + embalagens 0,75% + DAS 4,825% = 65,5%; 100% − 65,5% = 34,5%.
Distratores usados nos quizzes: 8.915 (só tirou a mercadoria: 20.000 − 11.085); 7.800 (usou a compra: 20.000 − 12.200); 10.000 (vendeu − pagou).

### 2.4 Formação de preço pelo markup divisor (refrigerante 2 L)
Percentuais sobre o preço de venda:
- imposto **5%** (o DAS de dezembro deu 4,825% das vendas; arredondado **para cima**, por segurança);
- despesas fixas **23%** = 3.450 ÷ 15.000. Os R$ 15.000 são as vendas de **um mês comum** (hipótese). Dezembro (Natal) vende mais; se usasse 20.000, o preço ficaria baixo nos meses fracos;
- lucro desejado **12%**.

Soma 40% → divisor = 1 − 0,40 = **0,60**. Preço = custo ÷ divisor.
- Refrigerante: custo com frete R$ 6,00 → preço **R$ 10,00**. Por unidade: imposto 0,50 + parte das fixas 2,30 + lucro 1,20 + custo 6,00 = 10,00. MC unitária = 10,00 − 6,00 − 0,50 = **R$ 3,50 (35%)**.
- Arroz 5 kg: custo 21,00 → **R$ 35,00**. Panetone: custo 15,00 → **R$ 25,00**.
- Multiplicador = 10 ÷ 6 = **1,6667** (o "markup" de 66,67% sobre o custo).
- Distratores: 21 × 1,40 = 29,40 ("somou 40% em cima do custo"); 21 × 1,20 = 25,20.

### 2.5 Markup × margem
| Situação (custo 6,00) | Preço | Markup sobre o custo | Margem bruta sobre o preço | Imposto 5% | MC | Fixas 23% | Lucro |
|---|---|---|---|---|---|---|---|
| Divisor 0,60 | 10,00 | 66,67% | 40% | 0,50 | 3,50 | 2,30 | **1,20 (12%)** |
| "Põe 50% em cima" | 9,00 | 50% | **33,33%** | 0,45 | 2,55 | 2,07 | **0,48 (5,3%)** |
| "Põe 30% em cima" | 7,80 | 30% | 23,08% | 0,39 | 1,41 | 1,794 | **−0,384 (prejuízo)** |
Ideia central: markup é **sobre o custo**; margem é **sobre o preço**. 50% em cima do custo não é 50% de ganho.

### 2.6 Descontos e promoções (refrigerante a R$ 10,00, MC R$ 3,50)
Vendas necessárias para manter a mesma MC total = MC antiga ÷ MC nova.
| Desconto | Preço | Imposto | MC nova | Precisa vender |
|---|---|---|---|---|
| 10% | 9,00 | 0,45 | 2,55 | 3,50 ÷ 2,55 = 1,3725 → **37,25% a mais** (100 un → 138 un) |
| 20% | 8,00 | 0,40 | 1,60 | 2,1875 → **118,75% a mais** |
| 35% | 6,50 | 0,325 | 0,175 | 20 vezes (1.900% a mais) |
| 40% | 6,00 | 0,30 | **−0,30** | **nenhum volume compensa**: cada unidade dá prejuízo |
Casos extremos que o simulador deve tratar: desconto que zera ou deixa a MC negativa ("cada venda tira dinheiro"); desconto 0% (nada muda); campo vazio (não calcula).

### 2.7 Dinâmica 2 "Preço justo" (gabarito do professor, não vai na folha)
| Produto | Custo | Preço pelo divisor | Concorrente | No preço do concorrente: imposto · MC · fixas · lucro |
|---|---|---|---|---|
| Refrigerante 2 L | 6,00 | 10,00 | 9,50 | 0,475 · 3,025 (31,84%) · 2,185 · **0,84 (8,84%)** |
| Arroz 5 kg | 21,00 | 35,00 | 29,90 | 1,495 · 7,405 (24,77%) · 6,877 · **0,528 (1,77%)** |
| Panetone | 15,00 | 25,00 | 27,90 | 1,395 · 11,505 (41,24%) · 6,417 · **5,088 (18,24%)** |
Leitura esperada: refrigerante a 9,50 ainda tem lucro (menor); arroz no preço do concorrente quase não dá lucro (pode ser "produto que traz o cliente", mas com cuidado); panetone pode ser vendido acima do divisor (o mercado aceita). Não há resposta única: o grupo precisa justificar.

## 3. Aula 04 · Saúde financeira
### 3.1 DRE gerencial de dezembro (por competência)
| Linha | R$ | % das vendas |
|---|---|---|
| Vendas | 20.000 | 100% |
| (−) Custos e despesas variáveis (CMV 11.085, frete 900, embalagens 150, DAS 965) | 13.100 | 65,5% |
| (=) Margem de contribuição | 6.900 | 34,5% |
| (−) Despesas fixas (aluguel 1.200, energia 450, internet 300, pró-labore 1.500) | 3.450 | 17,25% |
| (=) **Lucro de dezembro** | **3.450** | **17,25%** |
Simplificações declaradas: sem depreciação dos equipamentos; sem juros (não há empréstimo); os tributos do Simples (IRPJ, CSLL, PIS, COFINS, CPP, ICMS…) estão no DAS (LC 123, art. 13). Erro comum usado como distrator: esquecer o pró-labore → 4.950.

### 3.2 Lucro × caixa (por que o lucro foi 3.450 e o caixa só subiu 500)
3.450 (lucro) − 8.000 (vendas ainda não recebidas) − 1.115 (dinheiro que virou estoque) + 5.200 (compras ainda não pagas: 3.200 + 2.000) + 965 (DAS ainda não pago) = **500** = 5.500 − 5.000. ✔

### 3.3 Balanço simplificado
| | 01/12 | 31/12 |
|---|---|---|
| Caixa | 5.000 | 5.500 |
| A receber | 0 | 8.000 |
| Estoque | 8.000 | 9.115 |
| **Ativo circulante** | 13.000 | **22.615** |
| Equipamentos | 9.000 | 9.000 |
| **Ativo total** | **22.000** | **31.615** |
| Fornecedores | 0 | 5.200 |
| DAS a pagar | 0 | 965 |
| **Passivo (todo de curto prazo)** | 0 | **6.165** |
| **Patrimônio líquido** | **22.000** | **25.450** |
PL 01/12 = capital investido 15.000 + lucros de meses anteriores deixados no negócio 7.000 (hipótese). Variação do PL = 25.450 − 22.000 = **3.450 = lucro** (a retirada já entrou como pró-labore). ✔

### 3.4 Indicadores (31/12)
| Indicador | Conta | Resultado | Leitura |
|---|---|---|---|
| Lucratividade | 3.450 ÷ 20.000 | **17,25%** | de cada R$ 100 vendidos, R$ 17,25 de lucro (mês de Natal) |
| Rentabilidade (do mês) | 3.450 ÷ 22.000 (PL do início) | **15,68% no mês** | dezembro é exceção; comparar com meses comuns |
| Liquidez corrente | 22.615 ÷ 6.165 | **3,67** | bens e direitos de curto prazo cobrem 3,67 vezes as dívidas de curto prazo |
| Liquidez seca | (22.615 − 9.115) ÷ 6.165 | **2,19** | sem contar o estoque (opcional, só no flashcard) |
| Liquidez imediata | 5.500 ÷ 6.165 | **0,89** | o caixa de hoje **não** paga tudo o que vence: liga com o dia 25 da Aula 02 (R$ 685) |
| Endividamento | 6.165 ÷ 31.615 | **19,50%** | quase 1/5 do que a loja tem é devido a terceiros; tudo de curto prazo |
| Passivo ÷ PL | 6.165 ÷ 25.450 | 24,22% | (só no gabarito) |

### 3.5 Ponto de equilíbrio (PE)
PE = despesas fixas ÷ MC% = 3.450 ÷ 0,345 = **R$ 10.000 por mês**. Margem de segurança de dezembro = (20.000 − 10.000) ÷ 20.000 = **50%**.
- Sem o pró-labore (erro comum): 1.950 ÷ 0,345 = **R$ 5.652,17** (engana: parece fácil de atingir).
- Para lucrar R$ 2.070: (3.450 + 2.070) ÷ 0,345 = **R$ 16.000**.
- Se janeiro vender R$ 9.000: 9.000 × 0,345 − 3.450 = **−R$ 345** (prejuízo).

### 3.6 Simulador "E se…?" (a partir de 31/12)
| Ação | Caixa | Liq. corrente | Liq. imediata | Endividamento |
|---|---|---|---|---|
| Nada muda | 5.500 | 3,67 | 0,89 | 19,50% |
| Pagar hoje os fornecedores (5.200) | 300 | 18,05 | 0,31 | 3,65% |
| Mercadinho paga hoje (3.000) | 8.500 | 3,67 | 1,38 | 19,50% |
| Empréstimo de curto prazo (3.000) | 8.500 | 2,79 | 0,93 | 26,48% |
| Comprar R$ 3.000 de estoque a prazo | 5.500 | 2,79 | 0,60 | 26,48% |
Lição: nenhum indicador sozinho decide. Pagar tudo hoje melhora o endividamento e a liquidez corrente, mas deixa R$ 300 no caixa.

### 3.7 Personas da dinâmica "Médico de empresas" (mês fictício)
| | Açaí da Praça | Ateliê da Costureira | Mercadinho São José |
|---|---|---|---|
| Vendas | 7.000 | 4.000 | 30.000 |
| Variáveis | 3.500 | 800 | 22.500 |
| MC (MC%) | 3.500 (50%) | 3.200 (80%) | 7.500 (25%) |
| Fixas (inclui a retirada do dono) | 2.800 | 2.900 | 8.300 |
| Lucro (lucratividade) | 700 (10%) | 300 (7,5%) | **−800 (−2,67%)** |
| PE | 5.600 | 3.625 | **33.200 (> vendas)** |
| Caixa · a receber · estoque | 300 · 0 · 200 | 2.500 · 500 · 1.000 | 500 · 4.000 · 15.000 |
| Equipamentos | 7.000 | 4.000 | 10.000 |
| Passivo curto · longo prazo | 4.400 · 1.600 | 200 · 0 | 18.000 · 6.000 |
| Ativo · passivo · PL | 7.500 · 6.000 · 1.500 | 8.000 · 200 · 7.800 | 29.500 · 24.000 · 5.500 |
| Liq. corrente · imediata | **0,11** · 0,07 | 20,00 · 12,50 | 1,08 · **0,03** |
| Endividamento | **80%** | 2,5% | **81,36%** |
| Rentabilidade (lucro ÷ PL) | 46,67% | 3,85% | −14,55% |
Diagnóstico esperado: **Açaí** dá lucro, mas não tem dinheiro para as dívidas de curto prazo e deve muito (rentabilidade alta só porque o patrimônio é pequeno: risco) → alongar a dívida, não pegar mais, montar reserva. **Costureira** não deve e tem caixa, mas lucra pouco → rever o preço (Aula 03). **Mercadinho** vende abaixo do PE, está no prejuízo e quase sem caixa → corte de fixas, rever preços; para a Dona Rita, **risco de novo atraso** (liga com a decisão do slide 18). O Açaí vende R$ 7 mil por mês, como na Aula 01 (acima do limite do MEI); a costureira, R$ 4 mil (MEI). Os números internos das personas são novos e fictícios.

## 4. Aula 05 · Planejamento
### 4.1 Orçamento de fevereiro de 2027 (mesma estrutura de custos de dezembro: MC 34,5%, fixas 3.450)
Lucro = vendas × 0,345 − 3.450.
| Cenário | Vendas | MC | Lucro |
|---|---|---|---|
| Pessimista | 12.000 | 4.140 | **690** |
| Base (orçado) | 15.000 | 5.175 | **1.725** |
| Meta | 16.000 | 5.520 | **2.070** |
| Otimista | 18.000 | 6.210 | **2.760** |
| Realizado (fictício, slide de monitorar) | 14.200 | 4.899 | **1.449** |
Desvio do realizado: 1.449 − 1.725 = **−276** (= 800 a menos de vendas × 0,345). Cada R$ 1.000 a mais de vendas = **R$ 345** a mais de lucro.
Observação: a projeção de caixa da Aula 02 (fevereiro: entradas 14.000, saídas 12.500) é de **caixa**; o orçamento acima é de **competência** (vendas do mês). Os números não precisam ser iguais: parte das vendas a prazo de fevereiro entra em março.

### 4.2 Juros simples × compostos (R$ 6.000, 3% ao mês, 12 meses — exemplo fictício)
- Simples: 6.000 × 0,03 × 12 = **R$ 2.160** de juros (montante 8.160).
- Compostos (sem pagar nada no meio): 6.000 × 1,03¹² = **R$ 8.554,57** (juros 2.554,57).
- Em 12 parcelas iguais (tabela Price): parcela = 6.000 × 0,03 ÷ (1 − 1,03⁻¹²) = **R$ 602,77**; total 7.233,24; juros **1.233,24** (menos que 2.554,57 porque o saldo devedor cai a cada mês).
- 3% ao mês = 1,03¹² − 1 = **42,58% ao ano** (não é 36%).

### 4.3 CET (fórmula do art. 4º da Res. CMN 4.881/2020; tarifa e IOF de exemplo fictício)
Crédito de 6.000 liberado em 01/02/2027; tarifa 200 e IOF 100 (fictícios) descontados na liberação → FC₀ = **5.700**; 12 parcelas de 602,77 no dia 1º de cada mês (28 a 365 dias). Resolvendo Σ FCⱼ ÷ (1 + CET)^(dias/365) = FC₀: **CET = 58,29% ao ano**, contra 42,58% ao ano dos juros sozinhos. Mensal equivalente (meses iguais): 3,87% ao mês.
Ideia central: para comparar ofertas, compare o **CET**, não a taxa de juros nem só a parcela.

### 4.4 "10x de R$ 600 sem juros" ou R$ 5.400 à vista (exemplo fictício)
Quem parcela paga 6.000, R$ 600 a mais. Juros embutidos: taxa que faz 10 parcelas de 600 valerem 5.400 hoje = **1,96% ao mês** (26,27% ao ano).

### 4.4b Dinâmica 1 "Qual crédito escolher?" (gabarito do professor)
- Banco: paga 12 × 602,77 = **7.233,24** e recebe só 5.700 (CET 58,29% a.a.).
- Loja: 10 × 600 = **6.000** (ou 5.400 à vista); juros embutidos 1,96% a.m.
- Cheque especial a 8% ao mês (exemplo fictício), pago tudo depois de 6 meses: 6.000 × 1,08⁶ = **9.521,25**.
- Juros escondidos: no "sem juros" da loja (comparado com o à vista) e nas tarifas/IOF do banco (por isso o CET é maior que a taxa).
- Escolha esperada: não há única; o cheque especial é a pior para prazo longo. Bons argumentos citam CET, total pago e efeito no caixa.

### 4.5 Reserva (depósito no fim de cada mês; rendimentos de exemplo)
Meta: R$ 3.250 (a falta de capital de giro calculada na Aula 02).
| Guardando R$ 500/mês | Mês em que passa de 3.250 | Saldo |
|---|---|---|
| sem rendimento | 7º | 3.500,00 |
| 0,6% ao mês (perto do que a poupança pagou em dez/2026, fonte BCB) | 7º | 3.563,63 (6º mês: 3.045,36) |
| 1,0% ao mês (exemplo fictício de aplicação) | 7º | 3.606,77 |
Lição: em prazo curto, quem faz a reserva crescer é o **depósito**, não o rendimento. Rendimento de 0,6% ao mês × custo do empréstimo de 3% ao mês: pegar dinheiro custa bem mais do que guardar rende.
Juntar R$ 600/mês a 0,6% para comprar o expositor à vista (5.400): 8 meses = 4.902,02; **9 meses = 5.531,43**.

### 4.6 Expansão: expositor de bebidas geladas (R$ 6.000; energia extra R$ 150/mês; MC 34,5%)
| Cenário | Vendas a mais | MC extra | Sobra/mês sem parcela | Com o empréstimo (602,77) | Com a loja (600) | Retorno do à vista (5.400) |
|---|---|---|---|---|---|---|
| Pessimista | 1.000 | 345 | 195 | **−407,77** | −405,00 | 27,7 meses |
| Base | 2.000 | 690 | 540 | **−62,77** | −60,00 | 10,0 meses |
| Otimista | 3.000 | 1.035 | 885 | **+282,23** | +285,00 | 6,1 meses |
Retorno pelo preço cheio no cenário base: 6.000 ÷ 540 = 11,1 meses. Leitura: no cenário base o expositor se paga, mas a parcela aperta o caixa durante 12 meses; no pessimista, financiar piora o caixa em ~R$ 400 por mês. Opção do mundo real a discutir: pedir o expositor **em comodato** à distribuidora (empréstimo do equipamento; depende do fornecedor e costuma exigir vender a marca).

### 4.7 Split payment no caixa (Reforma Tributária, IBS/CBS) · HIPÓTESE DE ENSINO (acrescentado em 15/12/2026)
O que é (LC 214/2025, art. 31; Res. CGIBS 6/2026, art. 28): na liquidação do pagamento, o prestador de pagamento (banco, maquininha, Pix) separa o IBS e a CBS e recolhe ao governo; o fornecedor recebe o líquido. Fontes e o que está em definição: `docs/fontes-oficiais.md`, fontes 13 a 17.

Hipóteses do simulador (slide 16), **todas de ensino**:
- empresa no **regime regular** de IBS/CBS (no Simples "puro" o IBS e a CBS continuam no DAS);
- **10% de cada venda retido** (não é alíquota real: o valor retido de verdade depende da alíquota, dos créditos das compras e do procedimento, padrão ou simplificado);
- hoje o imposto da venda é pago no **dia 20 do mês seguinte** (como o DAS do caso); com vendas espalhadas pelo mês, a venda média é no dia 15 → o imposto sai, em média, **35 dias** depois da venda;
- com o split, o imposto sai **no recebimento** (Res. CGIBS 6/2026, art. 31, I; venda parcelada: em cada parcela, art. 31, II).

Contas (vendas de um mês comum, R$ 15.000, as do orçamento de fevereiro):
| Prazo para receber | Imposto do mês | Cai na conta com o split | Folga de hoje | Capital de giro a mais = imposto × folga ÷ 30 | Falta da Aula 02 (3.250) com o split |
|---|---|---|---|---|---|
| 0 dias (Pix ou débito, na hora) | 1.500 | 13.500 | 35 dias | **+1.750** | **5.000** |
| 30 dias (cartão de crédito) | 1.500 | 13.500 | 5 dias | +250 | 3.500 |
| 35 dias | 1.500 | 13.500 | 0 | 0 (nada muda na média) | 3.250 |
| 60 dias (fiado no boleto) | 1.500 | 13.500 | −25 dias | **−1.250 (alívio)**: hoje paga o imposto 25 dias antes de receber | 2.000 |
Por que "× folga ÷ 30": o imposto nasce à razão de 1.500 por mês (50 por dia) e fica, em média, 35 dias no caixa; saldo médio = 50 × 35 = 1.750 (conferido dia a dia em `testes/conferencia-aulas-03-05.mjs`). Casos extremos: 0% ou vendas 0 → nada muda; vendas acima de R$ 1 bilhão, % acima de 50 ou prazo fora de 0–180 dias (ou quebrado) → aviso, sem conta.
Leitura: o imposto total **não muda**; muda a **data**. Com recebimento rápido, a folga que hoje financia o giro some e a reserva precisa crescer. Com prazo longo, o split alivia, porque hoje a empresa paga o imposto antes de receber. O lado bom: some o boleto do imposto no fim do mês (fica só o acerto, se houver).

## 5. Gabaritos das atividades
- **Aula 03** · Atividade 1: 1-a, 2-a, 3-a · Atividade 2: 1-a, 2-a, 3-a · Avaliação: 1-a, 2-a, 3-a, 4-a. (Na construção, as alternativas são embaralhadas por questão; a letra certa muda, o conteúdo não.)
- **Aula 04** · Atividade 1: 1-a, 2-a, 3-a · Atividade 2: 1-a, 2-a, 3-a · Avaliação: 1-a, 2-a, 3-a, 4-a. Decisão (Mercadinho): sem resposta única.
- **Aula 05** · Atividade 1: 1-a, 2-a, 3-a · Atividade 2: 1-a, 2-a, 3-a, 4-a (a 4ª é a do split payment; no site, a certa é a alternativa c) · Avaliação: 1-a, 2-a, 3-a, 4-a. Decisão (expositor): sem resposta única.
Os enunciados, alternativas e feedbacks completos estão em `plano-aulas-03-05.md`.

---

## Saída completa de `node testes/conferencia-aulas-03-05.mjs` (15/12/2026, com o split payment)
```

== Aulas 01–02 (conferência de que nada mudou)
ok    · soma dos pagamentos de dezembro = 1000000
ok    · saldo final de dezembro = 550000
ok    · vendas = recebido + a receber = 2000000

== Aula 03 · custos de dezembro
ok    · compras de mercadorias (7.000 + 3.200 + 2.000) = 12200
ok    · CMV = 8.000 + 12.200 − 9.115 = 11085
ok    · custos variáveis = CMV + frete + embalagens + DAS = 13100
ok    · despesas fixas = aluguel + energia + internet + pró-labore = 3450
ok    · margem de contribuição = 6900
ok    · MC % (x100) = 34.5
ok    · CV % (x100) = 65.5
ok    · DAS % das vendas (x1000) = 48.25
ok    · CMV % das vendas (x1000) = 554.25
ok    · frete % (x100) = 4.5
ok    · embalagens % (x100) = 0.75

== Aula 03 · formação de preço
ok    · despesas fixas ÷ 15.000 (x100) = 23
ok    · divisor = 0.6
ok    · preço do refrigerante (custo 6,00) = 10
ok    · refrigerante · imposto 5% = 0.5
ok    · refrigerante · MC unitária = 3.5
ok    · refrigerante · parte das fixas 23% = 2.3
ok    · refrigerante · lucro unitário = 1.2
ok    · markup sobre o custo (x100, 2 casas) = 66.67
ok    · multiplicador (4 casas) = 1.6667
ok    · margem bruta sobre o preço (x100) = 40
ok    · markup 50% · preço = 9
ok    · markup 50% · MC = 2.55
ok    · markup 50% · lucro = 0.48
ok    · markup 50% · margem bruta (x100, 2 casas) = 33.33
ok    · markup 30% · imposto = 0.39
ok    · markup 30% · MC = 1.41
ok    · markup 30% · parte das fixas = 1.794
ok    · markup 30% · lucro (prejuízo) = -0.384

== Aula 03 · promoções (refrigerante, preço normal 10,00, MC 3,50)
      desconto 10,00%: preço R$ 9,00, MC R$ 2.550, vender 1.3725 vezes (37,25% a mais)
      desconto 20,00%: preço R$ 8,00, MC R$ 1.600, vender 2.1875 vezes (118,75% a mais)
      desconto 35,00%: preço R$ 6,50, MC R$ 0.175, vender 20.0000 vezes (1.900,00% a mais)
      desconto 40,00%: preço R$ 6,00, MC R$ -0.300, vender NENHUM volume compensa
ok    · promo 10% · fator (4 casas) = 1.3725
ok    · promo 10% · 100 un viram (arred. p/ cima) = 138
ok    · promo 20% · fator = 2.1875
ok    · promo 40% · MC (negativa) = -0.3

== Aula 03 · dinâmica "Preço justo"
ok    · Arroz 5 kg · preço pelo divisor = 35
      no preço do concorrente R$ 29,90: imposto 1.495, MC 7.405 (24,77%), fixas 6.877, lucro 0.528 (1,77%)
ok    · Panetone · preço pelo divisor = 25
      no preço do concorrente R$ 27,90: imposto 1.395, MC 11.505 (41,24%), fixas 6.417, lucro 5.088 (18,24%)
ok    · Refrigerante 2 L · preço pelo divisor = 10
      no preço do concorrente R$ 9,50: imposto 0.475, MC 3.025 (31,84%), fixas 2.185, lucro 0.840 (8,84%)

== Aula 04 · DRE gerencial de dezembro
ok    · lucro de dezembro = 3450
ok    · lucratividade (x100) = 17.25
ok    · lucro sem o pró-labore (erro comum) = 4950

== Aula 04 · lucro × caixa
ok    · lucro − a receber − aumento do estoque + fornecedores + DAS a pagar = 500
ok    · variação do caixa (5.500 − 5.000) = 500

== Aula 04 · balanço simplificado
ok    · ativo 01/12 = 22000
ok    · PL 01/12 = 22000
ok    · ativo circulante 31/12 = 22615
ok    · ativo total 31/12 = 31615
ok    · passivo circulante 31/12 = 6165
ok    · PL 31/12 = 25450
ok    · PL 31/12 − PL 01/12 = lucro = 3450

== Aula 04 · indicadores
ok    · liquidez corrente (2 casas) = 3.67
ok    · liquidez seca (2 casas) = 2.19
ok    · liquidez imediata (2 casas) = 0.89
ok    · endividamento passivo/ativo (x100, 2 casas) = 19.5
ok    · passivo/PL (x100, 2 casas) = 24.22
ok    · rentabilidade lucro/PL inicial (x100, 2 casas) = 15.68

== Aula 04 · simulador "E se…?" (a partir do balanço de 31/12)
      base (nada muda): caixa R$ 5.500,00, liq. corrente 3.67, liq. imediata 0.89, endividamento 19,50%
      pagar hoje os fornecedores (5.200): caixa R$ 300,00, liq. corrente 18.05, liq. imediata 0.31, endividamento 3,65%
      Mercadinho paga hoje (3.000): caixa R$ 8.500,00, liq. corrente 3.67, liq. imediata 1.38, endividamento 19,50%
      empréstimo de curto prazo (3.000): caixa R$ 8.500,00, liq. corrente 2.79, liq. imediata 0.93, endividamento 26,48%
      comprar R$ 3.000 de estoque a prazo: caixa R$ 5.500,00, liq. corrente 2.79, liq. imediata 0.60, endividamento 26,48%
ok    · pagar fornecedores · liq. imediata (2 casas) = 0.31
ok    · empréstimo 3.000 · liq. corrente (2 casas) = 2.79

== Aula 04 · ponto de equilíbrio
ok    · PE = 3.450 ÷ 0,345 = 1000000
ok    · margem de segurança (x100) = 50
ok    · PE sem pró-labore (1.950 ÷ 0,345) = 5652.17
ok    · vendas para lucrar 2.070 = 16000
ok    · lucro se vender 9.000 = -345

== Aula 04 · personas (dinâmica "Médico de empresas")
      Açaí da Praça: MC 50,00%, lucro R$ 700,00 (lucratividade 10,00%), PE R$ 5.600,00, ativo R$ 7.500,00, passivo R$ 6.000,00, PL R$ 1.500,00, liq. corrente 0.11, liq. imediata 0.07, endividamento 80,00%, rentabilidade 46,67%
      Ateliê da Costureira: MC 80,00%, lucro R$ 300,00 (lucratividade 7,50%), PE R$ 3.625,00, ativo R$ 8.000,00, passivo R$ 200,00, PL R$ 7.800,00, liq. corrente 20.00, liq. imediata 12.50, endividamento 2,50%, rentabilidade 3,85%
      Mercadinho São José: MC 25,00%, lucro −R$ 800,00 (lucratividade -2,67%), PE R$ 33.200,00, ativo R$ 29.500,00, passivo R$ 24.000,00, PL R$ 5.500,00, liq. corrente 1.08, liq. imediata 0.03, endividamento 81,36%, rentabilidade -14,55%
ok    · Açaí · lucro = 700
ok    · Costureira · lucro = 300
ok    · Mercadinho · lucro = -800
ok    · Mercadinho · PE = 33200

== Aula 05 · orçamento de fevereiro e cenários (MC 34,5%, fixas 3.450)
ok    · orçado: vendas 15.000 → lucro = 1725
ok    · pessimista 12.000 → lucro = 690
ok    · otimista 18.000 → lucro = 2760
ok    · meta 16.000 → lucro = 2070
ok    · realizado 14.200 → lucro = 1449
ok    · desvio realizado − orçado = -276
ok    · cada R$ 1.000 a mais de vendas → lucro = 345

== Aula 05 · juros simples × compostos (R$ 6.000, 3% a.m., 12 meses, exemplo fictício)
ok    · juros simples (total) = 2160
ok    · montante composto = 8554.57
ok    · juros compostos = 2554.57
ok    · parcela (tabela Price) = 602.77
ok    · total pago em 12 parcelas = 7233.24
ok    · juros pagos no parcelado = 1233.24

== Aula 05 · CET (Res. CMN 4.881/2020, art. 4º; tarifa e IOF de EXEMPLO FICTÍCIO)
ok    · valor liberado (6.000 − 200 − 100) = 5700
      dias de cada parcela: 28, 59, 89, 120, 150, 181, 212, 242, 273, 303, 334, 365 (último = 365)
      CET pela fórmula oficial (dias/365): 58,29% ao ano
      taxa mensal equivalente (meses iguais): 3,87% ao mês → 57,72% ao ano
      taxa de juros do contrato: 3,00% a.m. → 42,58% ao ano
ok    · CET anual > taxa anual dos juros = 1

== Aula 05 · "10x de R$ 600 sem juros" ou R$ 5.400 à vista (exemplo fictício)
      juros embutidos: 1,96% ao mês (26,27% ao ano); paga R$ 600 a mais que à vista
ok    · juros embutidos (x100, 2 casas) = 1.96

== Aula 05 · dinâmica "Qual crédito?": cheque especial de EXEMPLO (8% a.m., 6 meses)
ok    · 6.000 × 1,08^6 = 9521.25
ok    · loja parcelada: total = 6000

== Aula 05 · reserva (depósito no fim de cada mês, rendimentos de EXEMPLO)
      R$ 500/mês, sem rendimento: chega a R$ 3.250 no mês 7 com R$ 3.500,00
      R$ 500/mês, 0,6% a.m. (perto da poupança de dez/2026): chega a R$ 3.250 no mês 7 com R$ 3.563,63
      R$ 500/mês, 1,0% a.m.: chega a R$ 3.250 no mês 7 com R$ 3.606,77
ok    · reserva 500/mês a 0,6% · 6 meses = 3045.36
ok    · reserva 500/mês a 0,6% · 7 meses = 3563.63
ok    · juntar R$ 600/mês a 0,6% · 9 meses (à vista 5.400) = 1
      R$ 600/mês a 0,6%: 8 meses R$ 4.902,02; 9 meses R$ 5.531,43

== Aula 05 · expositor de bebidas (R$ 6.000; energia extra R$ 150/mês; MC 34,5%)
      pessimista (+R$ 1.000,00 de vendas): MC extra R$ 345,00; sobra por mês sem parcela R$ 195,00; com parcela do banco −R$ 407,77; com a loja (600) −R$ 405,00; retorno à vista (5.400) em 27.7 meses
      base (+R$ 2.000,00 de vendas): MC extra R$ 690,00; sobra por mês sem parcela R$ 540,00; com parcela do banco −R$ 62,77; com a loja (600) −R$ 60,00; retorno à vista (5.400) em 10.0 meses
      otimista (+R$ 3.000,00 de vendas): MC extra R$ 1.035,00; sobra por mês sem parcela R$ 885,00; com parcela do banco R$ 282,23; com a loja (600) R$ 285,00; retorno à vista (5.400) em 6.1 meses
ok    · base · caixa por mês com o empréstimo = -62.77
ok    · base · retorno do preço cheio 6.000 em meses (1 casa) = 11.1

== Aula 05 · split payment (HIPÓTESE DE ENSINO: 10% retido; imposto de hoje no dia 20 do mês seguinte)
ok    · saldo médio de imposto no caixa (dia a dia) ≈ 1.500 × 35 ÷ 30 = 175000
ok    · capital de giro a mais · prazo 0 dias = 1750
ok    · capital de giro a mais · prazo 30 dias = 250
ok    · capital de giro a mais · prazo 35 dias = 0
ok    · capital de giro a mais · prazo 60 dias = -1250
ok    · cai na conta com o split = 13500
ok    · falta de capital de giro da Aula 02 com o split = 5000

Todas as conferências passaram.
```
