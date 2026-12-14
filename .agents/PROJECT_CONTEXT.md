# Contexto do projeto — curso GES2

- **Curso:** Gestão Financeira para Pequenos Negócios — Instituto Lótus, turma GES2, 14 a 18/12/2026, 18h–22h, 20 h. Público a partir de 14 anos, iniciantes e empreendedores.
- **Especificação completa:** [docs/especificacao.md](../docs/especificacao.md). Direção de arte: [docs/direcao-de-arte.md](../docs/direcao-de-arte.md). Fontes oficiais: [docs/fontes-oficiais.md](../docs/fontes-oficiais.md). Gabarito: [docs/estudo-de-caso-e-gabarito.md](../docs/estudo-de-caso-e-gabarito.md).
- **Metodologia transversal DSDM:** Diagnosticar, Simular, Decidir, Monitorar.
- **Estudo de caso:** Comércio Nova Olinda — saldo inicial 5.000; vendas 20.000; recebido 12.000; pago 10.000; retirada 1.500; saldo final 5.500; a receber 8.000. **Não calcular lucro com esses dados.**
- **Arquitetura:** site estático em slides 16:9 (1280×720), `index.html` (aula), `painel.html` (professor), GitHub Pages a partir do `main`; backend Google Apps Script (`apps-script/backend.js`) com planilha Google privada; testes locais em `testes/` (servidor que imita o Apps Script).
- **Identidade visual:** Azul Lótus #4A609D, Amarelo Ouro #D4C236, Carvão #333333; Oswald + Montserrat; temas claro/escuro; imagens em `assets/aula-01/`.
- **Estado:** Aula 01 publicada e validada em produção em 14/12/2026 (17 testes ao vivo). Aulas 02–05, exportação do Caderno (Excel/PDF) e materiais de impressão pendentes.
- **Produção:** site https://lucianocabralsf.github.io/aula-gestao-financeira/ · o Web App do Apps Script e a planilha são produção: **não alterar sem aprovação humana**.
- **Testes que um agente pode rodar no Actions:** `node testes/teste-backend.mjs` (com `node testes/servidor-local.mjs 8790` em segundo plano) e `node .agents/orquestrador/teste-orquestrador.mjs`.
