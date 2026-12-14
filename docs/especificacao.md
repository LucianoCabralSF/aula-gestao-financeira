# Especificação do projeto (registro)

Especificação enviada pelo Luciano em 13/12/2026, gravada aqui como registro, sem alterações.

---

# PROJETO — GESTÃO FINANCEIRA PARA PEQUENOS NEGÓCIOS

1. Contexto: ambiente interativo do curso Gestão Financeira para Pequenos Negócios do Instituto Lótus. Turma GES2. De 14 a 18/12/2026, das 18h às 22h, 20h no total. Público: a partir de 14 anos, iniciantes e empreendedores. O conteúdo deve ser tecnicamente correto, leve, acessível, progressivo e voltado aos pequenos negócios.

2. Referência obrigatória: https://github.com/LucianoCabralSF/aula-educacao-financeira. Preservar: a identidade visual do Instituto Lótus (Azul Lótus #4A609D, Amarelo Ouro #D4C236, Carvão #333333; fontes Oswald e Montserrat); slides 16:9 com base em 1280×720; nenhuma rolagem no projetor; atividades por QR Code; temas claro e escuro; navegação e indicador de progresso; feedback pedagógico; responsividade e acessibilidade. Criar um projeto independente, sem modificar o original.

3. Objetivo: o aluno conhecer a realidade financeira de um negócio, identificar riscos e decidir com fundamento. Não é pós-graduação: traduzir conceitos em ferramentas práticas. Metodologia transversal DSDM em todos os encontros: Diagnosticar, Simular, Decidir, Monitorar.

4. Currículo.
Aula 01, Organização financeira: separação PF/PJ; capital investido; pró-labore, retiradas e distribuição de lucros; MEI, ME e obrigações tributárias básicas; faturamento, recebimento, lucro e caixa; registro de entradas e saídas; contas a pagar e receber.
Aula 02, Fluxo de caixa: caixa × competência; fluxo diário e mensal; projeções; capital de giro; ciclo financeiro; NCG; Pix, cartões e taxas.
Aula 03, Custos e preços: custos × despesas; fixos e variáveis; margem de contribuição; markup e margem de lucro; formação de preços; descontos e promoções.
Aula 04, Saúde financeira: DRE gerencial simplificada; balanço simplificado; ponto de equilíbrio; lucratividade, liquidez, rentabilidade e endividamento; interpretação.
Aula 05, Planejamento: metas e orçamento; crédito e custo financeiro; simulação de investimentos; expansão; cenários; plano de ação individual; exportação do material do curso.

5. Arquitetura: HTML/CSS/JS, Google Apps Script, Google Sheets (banco central), Google Drive (armazenamento e exportação) e GitHub. O aluno nunca edita a planilha; tudo acontece pelas páginas HTML.

6. Identificação. No primeiro acesso: nome completo, vínculo com a GES2, ID individual permanente, credencial ou código de acesso individual e registro do início. Nos acessos seguintes: recuperar sessão e progresso, carregar só os dados do próprio aluno e continuar o que ficou pela metade. O nome não pode ser chave nem autenticação. Considerar nomes iguais e dispositivos compartilhados. Ter opção de sair.

7. Planilha "Instituto Lótus — GES2 — Banco de Dados Acadêmico e Financeiro", com as abas: CONFIG, ALUNOS, SESSOES, PROGRESSO, ATIVIDADES, NEGOCIOS, DIAGNOSTICO, CLASSIFICACAO, MOVIMENTACOES, CONTAS, FLUXO_CAIXA, CAPITAL_GIRO, CUSTOS, PRECIFICACAO, DRE, BALANCO, INDICADORES, SIMULACOES, PLANO_ACAO, EXPORTACOES, LOG. Campos, conforme a aba: id do registro, id do aluno, id do negócio, id da atividade, data e hora, versão, dados e situação.

8. Integridade e segurança: isolamento por aluno validado no servidor; salvamento automático; controle de concorrência; anti-duplicidade; validação no front e no back; histórico de alterações; IDs únicos; recuperação de atividades interrompidas; tratamento de falhas de conexão; reenvio seguro; permissões de administrador. Nunca sobrescrever registros de outro aluno. Preservar as versões anteriores de operações financeiras e de respostas corrigidas. A planilha não pode ser pública. Nenhum segredo ou dado particular no HTML. Pedir só os dados pessoais necessários (LGPD; há alunos menores de idade). Usar dados financeiros fictícios.

9. Estudo de caso "Comércio Nova Olinda", que acompanha os 5 encontros. Saldo inicial 5.000; vendas realizadas 20.000; vendas recebidas 12.000; compras e despesas pagas 10.000; retirada do dono 1.500; saldo final 5.500; a receber 8.000. Não calcular lucro com esses dados (são insuficientes). Cada aluno tem sua própria instância do negócio, sem interferir na dos outros. Saldos, movimentações e decisões continuam de uma aula para a outra.

10. Aula 01 (prioridade). Abertura: uma comerciante vende muito no fim de semana e na terça não tem dinheiro para pagar os fornecedores. Perguntas: se vende tanto, por que falta dinheiro? Uma empresa pode vender muito e quebrar? Dinheiro no caixa é lucro? Você sabe quanto realmente ganha? Atividades: (1) diagnóstico dos hábitos financeiros; (2) classificar 10 movimentações em pessoais ou empresariais; (3) simulação de retiradas do proprietário; (4) registro individual de entradas e saídas; (5) cadastro de contas a pagar e receber; (6) compromisso individual de melhoria; (7) avaliação final. Todas com feedback explicativo e salvas no banco. Roteiro: 18h00–18h20 provocação e diagnóstico; 18h20–19h00 separação financeira; 19h00–19h40 formalização, patrimônio e obrigações; 19h40–20h00 faturamento, recebimento e lucro; 20h00–20h15 intervalo; 20h15–21h00 organização financeira; 21h00–21h40 estudo de caso interativo; 21h40–22h00 avaliação e encerramento. Conferir informações tributárias e legais em fontes oficiais vigentes.

11. Painel do professor (protegido): alunos cadastrados, participação por encontro, atividades concluídas e pendentes, desempenho individual e da turma, questões com mais erros, progresso nos 5 encontros, conteúdos que precisam de revisão.

12. Caderno de Gestão Financeira do aluno (fim do curso): diagnóstico, entradas e saídas, contas, fluxo de caixa, custos, calculadora de preços, margem de contribuição, DRE, balanço, indicadores, orçamento, simulações e plano de ação. Excel editável com fórmulas que funcionam fora do site, e PDF individual quando pedido.

13. Por encontro: apresentação HTML, roteiro do professor, gabarito comentado, material de consulta do aluno, memória de cálculo e atividades.

14. Etapas: 1 infraestrutura, autenticação e banco; 2 interface e identidade; 3 Aula 01 completa; 4 testes de integração; 5 auditoria pedagógica e financeira; 6 aulas 02–05; 7 painel e exportações. Priorizar a Aula 01 inteira, com salvamento e recuperação. Liberar a Aula 01 sem esperar as outras.

15. Aceitação (testar antes de entregar): projetor, celular, QR Codes, identificação, 2 alunos simultâneos, recuperação de sessão, salvamento automático, anti-duplicidade, isolamento, cálculos, simuladores, acessibilidade, falhas de conexão e exportação. Nada é declarado pronto sem teste. Entregar documentação de instalação, configuração e uso. Haverá auditoria técnica, financeira e pedagógica.
