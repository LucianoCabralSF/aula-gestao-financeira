# Direção de arte · Aula 01 (alterações visuais)

Pacote recebido: `C:\Users\LENOVO\Documents\Lotus_GES2_Assets_Aula01_Final` (copiado, a pasta original não foi alterada). Só WebP, 1672×941 px (16:9); fachada 369×327 px. Os 2 painéis de `referencias/` serviram só de direção de arte e **não** entraram no site (eles trazem uma definição de lucro simplificada que o curso não usa).

## Onde cada foto entra (mapeamento confirmado pelo Luciano)
| Foto | Tema | Slide |
|---|---|---|
| 08-insuficiencia-caixa | abertura provocativa | 7 · "A loja vende. Mesmo assim, falta dinheiro." (R$ 6.430 × R$ 480 → falta R$ 5.950, revelado no clique) |
| 07-fachada-recorte | apresentação do Comércio Nova Olinda | 8 · "Conheça o Comércio Nova Olinda" (em tamanho pequeno) |
| 01-separacao-financeira | finanças pessoais × empresariais | 15 · "Quatro passos para separar" |
| 03-formalizacao-documentos | formalização e documentação | 21 · capa do Bloco 3 |
| 05-compras-e-custos | compras e custos | 28 · capa do Bloco 4 |
| 06-conferencia-caixa | controle financeiro | 34 · capa do Bloco 5 |
| 04-registro-movimentacoes | entradas e saídas | 35 · "O livro-caixa em quatro passos" |
| 02-contas-futuras | contas a pagar e a receber | 39 · capa do Bloco 6 (agenda de janeiro) |

Os slides 7 e 8 são novos (o total passou de 48 para 50).

## Como foi feito
- A foto fica numa **coluna própria** (46% da largura, proporção original 16:9 com `object-fit: cover`, sem distorcer e sem cortar): nenhum texto fica por cima da foto.
- Textos, números, fórmulas, simuladores e atividades continuam em HTML.
- Cada foto tem `alt` descritivo, `width`/`height` reais (sem pulo de layout) e só carrega quando o slide atual ou o próximo é aberto.
- Se uma foto faltar ou não carregar, o slide volta a ser só texto, sem quebrar (testado sem nenhuma foto).
- Visual mais limpo: tirei o fundo pontilhado e afinei a borda colorida dos cartões (5 → 3 px). Cores Lótus (#4A609D, #D4C236, #333333), Oswald + Montserrat. No tema escuro, as fotos ficam 10% mais escuras para não ofuscar.

## Testes feitos
- 50 slides em 1280×720 e 1366×768, com e sem fotos: nenhum transborda (o menor tamanho de letra foi 20 px, no slide 5, agenda).
- Celular 375×812: foto abaixo do texto, sem rolagem para o lado.
- Tema escuro: conferido no slide 7.
- As 8 fotos carregam (tamanho natural conferido).

## Observações
- Só vieram versões WebP de 1672 px. No projetor (até 1920 px de largura) a foto ocupa cerca de 800 px: a resolução sobra. Não há original em alta para impressão grande.
- A foto 08 mostra no quadro os valores das contas e o caixa de R$ 480,00; o valor que falta (R$ 5.950,00) só aparece no clique.
- Fotos que ainda poderiam ajudar (não produzidas, só sugestão): 1) agenda/caderno com vencimentos para o slide 44 ("Dinheiro no caixa tem dono"), 16:9, ≥1600 px; 2) pessoa no celular respondendo atividade para o slide 4 ("Como entrar nas atividades"), 16:9, ≥1600 px.
