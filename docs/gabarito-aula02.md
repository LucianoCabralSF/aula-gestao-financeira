# Gabarito comentado e memória de cálculo · Aula 02 (valores fictícios)

Os cálculos são feitos por `aula-02-calculos.js` e conferidos por `node testes/teste-aula02.mjs`. Hipóteses de ensino: débito 1,5% em 1 dia; crédito 3,5% em 30 dias; Pix 0% no mesmo dia; antecipação 3%; estoque 30 dias, receber 20, pagar 15; gasto de R$ 250 por dia.

## 1. Normalidade (continuação da Aula 01)
Saldo em 31/12: R$ 5.500. Janeiro: 05 −3.200 → 2.300; 07 +3.000 → 5.300; 10 −1.200 → 4.100; 12 −450 → 3.650; 20 −965 → 2.685; 25 −2.000 → **685 (menor)**; 30 +5.000 → 5.685. Sem falta de caixa.

## 2. Atraso (Mercadinho paga no dia 26)
Dia 05 → 2.300; 10 → 1.100; 12 → 650; **20 → −315 (primeira falta)**; 25 → −2.315; 26 +3.000 → 685; 30 → 5.685.

## 3. Taxa de cartão
- Crédito R$ 1.000 em 10/01: taxa 1.000 × 3,5% = R$ 35; líquido R$ 965; cai em 10/01 + 30 dias = 09/02.
- Débito R$ 200 em 10/01: taxa R$ 3; líquido R$ 197; cai em 11/01.
- Fim de mês: crédito R$ 500 vendido em 31/01/2027 (prazo 30 dias corridos, calendário real) cai em **02/03/2027** (fevereiro tem 28 dias). Em 31/01/2028 (ano bissexto, fevereiro com 29 dias) cai em **01/03/2028**. O simulador usa datas reais, então basta digitar a data da venda.
- Pix R$ 100: líquido R$ 100 (hipótese de taxa zero).

## 4. Decisões no cenário de atraso
- **Antecipar a maquininha** (R$ 5.000, 3%): custo R$ 150, entram R$ 4.850 no dia 19. Dia 20: −315 + 4.850 = R$ 4.535. Resolve a falta, com custo.
- **Renegociar o Rio Negro para o dia 26**: o boleto de R$ 3.200 sai no mesmo dia em que o Mercadinho paga; o menor saldo fica R$ 685 e não há falta. Sem custo, mas depende do fornecedor. Adiar só para o dia 21 não resolve: a falta de R$ 315 apenas passa para o dia 21.
- **Esperar**: falta de R$ 315 em 20/01 e −R$ 2.315 em 25/01.
- Indicadores bons: menor saldo previsto dos próximos 15 dias; dias de atraso dos clientes. "Total vendido" não mostra quando o dinheiro entra.

## 5. Fluxo mensal (Fev e Mar são hipóteses)
Jan: 5.500 + 8.000 − 7.815 = **5.685**. Fev: 5.685 + 14.000 − 12.500 = **7.185**. Mar: 7.185 + 15.000 − 12.800 = **9.385**. É saldo de caixa, **não lucro**.

## 6. Ciclo financeiro e NCG (hipóteses)
Ciclo operacional = 30 + 20 = 50 dias. Ciclo financeiro = 50 − 15 = **35 dias**. NCG = 250 × 35 = **R$ 8.750**. Caixa de R$ 5.500: faltam **R$ 3.250**. Se receber em 10 dias: ciclo 25; NCG = R$ 6.250 (redução de R$ 2.500).

## Gabarito das atividades
Atividade 1: 1-a, 2-a (500 × 3,5% = 17,50; líquido 482,50; 09/02), 3-b. Atividade 2: 1-a (35 dias), 2-a (R$ 8.750), 3-a. Atividade 4: 1-a (dia 20, R$ 315), 2-a (4.850; custo 150), 3-a (caixa ≠ lucro). Atividade 3 (decisão): não há resposta única; o feedback explica custo e risco de cada escolha.

## Lucro
O lucro do Comércio Nova Olinda **não** é calculado: faltam os custos das mercadorias vendidas.
