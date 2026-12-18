// =====================================================================
// Gestão Financeira para Pequenos Negócios · Turma GES2 · Instituto Lótus
// Backend (Google Apps Script ligado à planilha da turma).
//
// Segurança e integridade:
// - O aluno é identificado por um ID permanente (ex.: G2-7KQ4) e um CÓDIGO DE ACESSO
//   individual. O código é guardado só como hash SHA-256 com sal (aba ALUNOS).
// - Cada pedido traz um TOKEN de sessão (aba SESSOES guarda só o hash do token).
//   O servidor descobre QUEM é o aluno pelo token: o site nunca diz "sou o aluno X".
// - Respostas e operações nunca são apagadas: cada envio vira uma nova versão
//   (aba ATIVIDADES e abas de domínio); a anterior fica marcada "substituida".
// - Anti-duplicidade: cada envio tem um id único (req). Reenvio do mesmo id não grava de novo.
// - Concorrência: o envio informa a versão que o aparelho conhecia (base). Se outro
//   aparelho já gravou uma versão mais nova, o servidor recusa e devolve a mais nova.
// - Professor: senha na aba CONFIG (planilha privada). Nada secreto fica no site.
// =====================================================================

var TZ = 'America/Manaus';
var AULAS_EXISTENTES = [1, 2, 3, 4, 5];
var TURMA = 'GES2';
var VERSAO_BACKEND = 'v7';
var SESSAO_HORAS = 24 * 21;     // sessão do aluno: o celular fica logado o curso todo (só sai em "sair")
var SESSAO_PROF_HORAS = 14;
var MAX_TENTATIVAS = 5;          // código errado: depois de 5, espera 10 minutos
var MIN_PARCIAL = 3;             // parcial anônimo só com 3 ou mais respostas

// ---------------------------------------------------------------------
// Abas e cabeçalhos (a ordem das colunas é a ordem destes arrays)
// ---------------------------------------------------------------------
var BASE_REG = ['registro_id', 'aluno_id', 'negocio_id', 'atividade_id', 'data_hora', 'versao', 'situacao'];
var ABAS = {
  CONFIG: ['chave', 'valor', 'descricao'],
  ALUNOS: ['aluno_id', 'nome', 'turma', 'criado_em', 'codigo_hash', 'codigo_sal', 'situacao', 'ultimo_acesso', 'negocio_id'],
  SESSOES: ['sessao_id', 'aluno_id', 'tipo', 'token_hash', 'criada_em', 'expira_em_ms', 'situacao'],
  PROGRESSO: ['registro_id', 'aluno_id', 'aula', 'atividade_id', 'situacao', 'versao', 'nota_primeira', 'nota_melhor', 'total', 'atualizado_em', 'rascunho', 'rascunho_em'],
  ATIVIDADES: BASE_REG.concat(['req_id', 'nota', 'total', 'dados', 'respostas']),
  NEGOCIOS: ['negocio_id', 'aluno_id', 'nome', 'criado_em', 'saldo_inicial', 'vendas_realizadas', 'vendas_recebidas', 'pagamentos', 'retiradas', 'saldo_registrado', 'a_receber', 'a_pagar', 'versao', 'atualizado_em', 'situacao'],
  DIAGNOSTICO: BASE_REG.concat(['perfil', 'pontuacao', 'faixa', 'respostas', 'atencao']),
  CLASSIFICACAO: BASE_REG.concat(['item', 'descricao', 'resposta', 'correta', 'acertou']),
  MOVIMENTACOES: BASE_REG.concat(['item', 'descricao', 'valor', 'tipo_informado', 'tipo_correto', 'acertou', 'afeta_caixa']),
  CONTAS: BASE_REG.concat(['documento', 'descricao', 'tipo_informado', 'valor_informado', 'dia_informado', 'tipo_correto', 'valor_correto', 'dia_correto', 'acertou']),
  FLUXO_CAIXA: BASE_REG.concat(['dados']),
  CAPITAL_GIRO: BASE_REG.concat(['dados']),
  CUSTOS: BASE_REG.concat(['dados']),
  PRECIFICACAO: BASE_REG.concat(['dados']),
  DRE: BASE_REG.concat(['dados']),
  BALANCO: BASE_REG.concat(['dados']),
  INDICADORES: BASE_REG.concat(['dados']),
  SIMULACOES: BASE_REG.concat(['simulador', 'parametros', 'resultado']),
  PLANO_ACAO: BASE_REG.concat(['acao', 'prazo', 'indicador', 'observacao']),
  // v6 (16/12/2026): preços da atividade em folha Bazar Estrela (a3ficha)
  PRECOS: BASE_REG.concat(['item', 'custo_informado', 'preco_informado', 'custo_correto', 'preco_correto', 'acertou', 'observacao']),
  EXPORTACOES: BASE_REG.concat(['tipo', 'arquivo', 'dados']),
  LOG: ['data_hora', 'tipo', 'aluno_id', 'acao', 'detalhe', 'req_id']
};

// ---------------------------------------------------------------------
// Atividades (ids usados nos QR codes). Aula 01 completa; 02–05 entram depois.
// ---------------------------------------------------------------------
var ATIVIDADES = {
  a1diag:   { aula: 1, titulo: 'A1·1 Diagnóstico dos hábitos', total: 16 },
  a1class:  { aula: 1, titulo: 'A1·2 Pessoal ou empresarial', total: 10 },
  a1ret:    { aula: 1, titulo: 'A1·3 Retirada do dono', total: 3 },
  a1mov:    { aula: 1, titulo: 'A1·4 Livro-caixa', total: 13 },
  a1contas: { aula: 1, titulo: 'A1·5 Contas a pagar e receber', total: 9 },
  a1comp:   { aula: 1, titulo: 'A1·6 Compromisso de melhoria', total: 1 },
  a1aval:   { aula: 1, titulo: 'A1·7 Avaliação final', total: 8 },
  // Aula 02 · Fluxo de caixa (acrescentadas em 15/12/2026; as da Aula 01 não mudam)
  a2mexe:   { aula: 2, titulo: 'A2·1 Mexe no caixa de janeiro?', total: 8 },
  a2maq:    { aula: 2, titulo: 'A2·2 Maquininha e datas', total: 3 },
  a2ciclo:  { aula: 2, titulo: 'A2·3 Ciclo financeiro e NCG', total: 3 },
  a2livro:  { aula: 2, titulo: 'A2·4 Livro caixa da Oficina', total: 18 },
  a2dec:    { aula: 2, titulo: 'A2·5 Mercadinho atrasou: decisão', total: 2 },
  a2aval:   { aula: 2, titulo: 'A2·6 Avaliação final', total: 6 },
  // Aula 03 · Custos e preços (acrescentadas em 16/12/2026)
  a3class:  { aula: 3, titulo: 'A3·1 Custos de dezembro classificados', total: 12 },
  a3cmv:    { aula: 3, titulo: 'A3·2 CMV e margem', total: 3 },
  a3preco:  { aula: 3, titulo: 'A3·3 Markup, preço e promoção', total: 3 },
  a3aval:   { aula: 3, titulo: 'A3·4 Avaliação final', total: 4 },
  // v6 (16/12/2026): atividade em folha do Bazar Estrela, no lugar da a3preco (que continua aqui)
  a3ficha:  { aula: 3, titulo: 'A3·3 Bazar Estrela: preços de Natal', total: 12 },
  // Aula 04 · Saúde financeira (acrescentadas em 16/12/2026)
  a4dre:    { aula: 4, titulo: 'A4·1 A DRE de dezembro', total: 15 },
  a4luc:    { aula: 4, titulo: 'A4·2 DRE, caixa e ponto de equilíbrio', total: 3 },
  a4ind:    { aula: 4, titulo: 'A4·3 Indicadores', total: 3 },
  a4dec:    { aula: 4, titulo: 'A4·4 Mercadinho a prazo: decisão', total: 2 },
  a4aval:   { aula: 4, titulo: 'A4·5 Avaliação final', total: 4 },
  // Aula 05 · Planejamento (acrescentadas em 16/12/2026)
  a5cred:   { aula: 5, titulo: 'A5·1 Juros e crédito', total: 3 },
  a5giro:   { aula: 5, titulo: 'A5·2 Orçamento, reserva e split payment', total: 4 },
  a5dec:    { aula: 5, titulo: 'A5·3 Expositor: decisão', total: 1 },
  a5plano:  { aula: 5, titulo: 'A5·4 Meu plano de ação', total: 1 },
  a5aval:   { aula: 5, titulo: 'A5·5 Avaliação final', total: 4 }
};

// ---------------------------------------------------------------------
// Gabaritos e dados do estudo de caso (iguais aos do site; o servidor corrige)
// ---------------------------------------------------------------------
var CASO = { saldoInicial: 5000, vendas: 20000, recebidas: 12000, pagas: 10000, retirada: 1500, saldoFinal: 5500, aReceber: 8000 };

var DIAG_INV = [false, false, true, false, false, true, false, false]; // true = "sempre" é ruim
var DIAG_TXT = ['Anota todas as vendas e recebimentos', 'Anota todos os gastos e pagamentos', 'Mistura o dinheiro da casa com o do negócio',
  'Sabe quanto tem a receber', 'Sabe as contas dos próximos 15 dias', 'Pega dinheiro do caixa sem anotar', 'Confere o caixa', 'Sabe quanto o dono retira'];
var DIAG_PERFIS = ['quero', 'familia', 'informal', 'mei', 'me'];

var CLASS_ITENS = [
  ['Compra de 30 fardos de refrigerante para revender', 'pj'],
  ['Mensalidade da escola do filho da dona', 'pf'],
  ['Aluguel do ponto da loja', 'pj'],
  ['Rancho do mês da família, pago com dinheiro tirado da gaveta do caixa', 'pf'],
  ['DAS (imposto mensal) da empresa', 'pj'],
  ['Presente de aniversário da sobrinha, pago com o cartão da empresa', 'pf'],
  ['Sacolas e embalagens da loja, pagas com o Pix pessoal da dona', 'pj'],
  ['Conta do celular pessoal da dona', 'pf'],
  ['Frete do barco para trazer mercadoria de Manaus', 'pj'],
  ['Gasolina da moto no passeio de domingo da família', 'pf']
];

// livro-caixa de dezembro: e = entrada, s = saída da empresa, r = retirada do dono, n = ainda não mexe no caixa
var MOV_ITENS = [
  ['Vendas à vista em dinheiro e Pix', 9000, 'e'],
  ['Vendas no cartão de débito (já caíram na conta)', 3000, 'e'],
  ['Vendas no cartão de crédito parcelado (o dinheiro cai em 30/01)', 5000, 'n'],
  ['Venda a prazo para o Mercadinho São José (vence 07/01)', 3000, 'n'],
  ['Compra de mercadorias, paga aos fornecedores', 7000, 's'],
  ['Aluguel do ponto', 1200, 's'],
  ['Frete do barco Manaus–Nova Olinda', 900, 's'],
  ['Energia e água da loja', 450, 's'],
  ['Internet e mensalidade da maquininha', 300, 's'],
  ['Sacolas e embalagens', 150, 's'],
  ['Dinheiro que a dona levou para as despesas de casa', 1500, 'r'],
  ['Pedido de bebidas recebido, para pagar em 05/01', 3200, 'n']
];

// agenda de janeiro: tipo p = pagar, r = receber
var CONTAS_DOCS = [
  ['Boleto · Distribuidora Rio Negro (bebidas)', 'p', 3200, 5],
  ['Recibo do aluguel do ponto', 'p', 1200, 10],
  ['Conta de energia e água', 'p', 450, 12],
  ['DAS do Simples Nacional (valor fictício informado pela contabilidade)', 'p', 965, 20],
  ['Nota de compra · Atacado Madeira (mercearia)', 'p', 2000, 25],
  ['Nota de venda a prazo · Mercadinho São José', 'r', 3000, 7],
  ['Extrato da maquininha · crédito parcelado', 'r', 5000, 30]
];
var CONTAS_SALDO_HOJE = 5500;

// semana da retirada (atividade 3): caixa de segunda e os compromissos da semana
var RET_SEMANA = [['segunda', 0], ['terça', -2400], ['quinta', 1800], ['sexta', -800]];
var RET_CAIXA = 3000;
var RET_FORMAS = ['prolabore', 'cheio', 'gaveta'];
var RET_LUCRO = ['sim', 'nao', 'metade'];

var AVAL_CERTAS = [3, 0, 0, 0, 0, 1, 0, 0];
var AVAL_NOPC = [4, 3, 3, 3, 3, 3, 4, 3];

// ---- Aula 02 (gabaritos iguais aos do site)
var A2_QUIZ = {
  a2mexe: { certas: [0, 1, 0, 1, 0, 1, 1, 0], nopc: [2, 2, 2, 2, 2, 2, 2, 2] },
  a2maq:  { certas: [1, 2, 1], nopc: [3, 3, 3] },
  a2ciclo:{ certas: [1, 2, 0], nopc: [3, 3, 3] },
  a2aval: { certas: [0, 1, 2, 1, 2, 1], nopc: [3, 3, 3, 3, 3, 3] }
};
// livro caixa da Oficina Duas Rodas (01 a 10/02): e = entrada, s = saída, r = retirada do dono, n = não mexe no caixa
// Aula 03: gabaritos (iguais aos do site)
var A3_FICHA = [['A', 15, 30, 'caneca personalizada'], ['B', 18, 36, 'kit de sabonetes'], ['C', 24, 48, 'panetone trufado'], ['D', 75, 150, 'cesta de Natal']];
var A3_QUIZ = {
  a3cmv:  { certas: [1, 2, 0], nopc: [3, 3, 3] },
  a3preco:{ certas: [2, 0, 1], nopc: [3, 3, 3] },
  a3aval: { certas: [1, 0, 2, 1], nopc: [3, 3, 3, 3] }
};
// [descrição, valor, tipo] · cv custo variável · dv despesa variável · cf custo fixo · df despesa fixa · fora não é gasto do mês
var A3_CLASS = [
  ['Mercadoria vendida em dezembro (CMV)', 11085, 'cv'], ['Aluguel do ponto', 1200, 'df'], ['Frete do barco das mercadorias', 900, 'cv'],
  ['Compra de mercadorias de dezembro', 12200, 'fora'], ['Sacolas e embalagens', 150, 'dv'], ['Pró-labore da Dona Rita', 1500, 'df'],
  ['DAS de dezembro (% das vendas)', 965, 'dv'], ['Energia e água', 450, 'df'], ['Saldo do caixa em 31/12', 5500, 'fora'],
  ['Internet e mensalidade da maquininha', 300, 'df']];
var A3_TIPOS = ['cv', 'dv', 'cf', 'df', 'fora'], A3_VAR = 13100, A3_FIX = 3450;
// Aula 04: gabaritos (iguais aos do site)
var A4_QUIZ = {
  a4luc:  { certas: [1, 2, 0], nopc: [3, 3, 3] },
  a4ind:  { certas: [2, 0, 1], nopc: [3, 3, 3] },
  a4aval: { certas: [1, 0, 2, 1], nopc: [3, 3, 3, 3] }
};
// [ficha, valor, d = entra na DRE · f = fica fora]
var A4_DRE = [
  ['Vendas de dezembro', 20000, 'd'],
  ['Mercadorias vendidas (CMV)', 11085, 'd'],
  ['Frete do barco das compras', 900, 'd'],
  ['Sacolas e embalagens', 150, 'd'],
  ['DAS de dezembro (pago em 20/01)', 965, 'd'],
  ['Aluguel do ponto', 1200, 'd'],
  ['Energia e água', 450, 'd'],
  ['Internet e maquininha', 300, 'd'],
  ['Pró-labore da Dona Rita', 1500, 'd'],
  ['Mercadinho paga em 07/01 a venda de dezembro', 3000, 'f'],
  ['Pagamento do boleto do Rio Negro em 05/01', 3200, 'f'],
  ['Saldo do caixa em 31/12', 5500, 'f'],
  ['Estoque em 31/12', 9115, 'f']];
var A4_MC = 6900, A4_LUCRO = 3450;
var A4_DEC_ACOES = ['prazo', 'vista', 'limite'], A4_DEC_IND = ['menor', 'total', 'atraso'];
// Aula 05: gabaritos (iguais aos do site)
var A5_QUIZ = {
  a5cred: { certas: [1, 2, 0], nopc: [3, 3, 3] },
  a5giro: { certas: [2, 1, 0, 2], nopc: [3, 3, 3, 3] },
  a5aval: { certas: [1, 2, 0, 1], nopc: [3, 3, 3, 3] }
};
var A5_ESC = ['emp', 'loja', 'vista', 'comodato'], A5_IND = ['sobra', 'geladas', 'juros'];
var A5_PLANO = ['oque', 'quanto', 'ate', 'medir', 'ind', 'rev', 'a1', 'q1', 'c1', 'a2', 'q2', 'c2', 'a3', 'q3', 'c3'];
var A2_LIVRO = [
  ['01/02 Serviços à vista (Pix e dinheiro)', 1450, 'e'], ['01/02 Peças à vista na Moto Peças', 980, 's'],
  ['02/02 Aluguel da oficina', 1100, 's'], ['02/02 Motos da Pousada Rio Abacaxis (paga em 20/02)', 750, 'n'],
  ['03/02 Serviços no Pix', 700, 'e'], ['03/02 Serviços no cartão de crédito (cai em 30 dias)', 600, 'n'],
  ['03/02 Retirada para a casa', 500, 'r'], ['04/02 Energia', 390, 's'],
  ['04/02 Compressor em 6x no cartão da oficina (1ª fatura 10/03)', 1800, 'n'], ['05/02 Serviços à vista', 1650, 'e'],
  ['05/02 Ajudante da semana', 450, 's'], ['06/02 Serviços à vista', 900, 'e'],
  ['06/02 Dona Ana paga o fiado de janeiro', 200, 'e'], ['08/02 Boleto da Moto Peças (compra de janeiro)', 2400, 's'],
  ['09/02 Serviços à vista', 1100, 'e'], ['10/02 Ajudante da semana', 450, 's']
];
var A2_LIVRO_SALDO = 2030, A2_LIVRO_MENOR = 1380;
var A2_DEC_ACOES = ['ant', 'nego', 'nada'], A2_DEC_IND = ['menor', 'vendas', 'atraso'];

var COMP_ACOES = ['conta', 'prolabore', 'anotar', 'agenda', 'conferir', 'comprovantes', 'formalizar', 'cobrar'];
var COMP_PRAZOS = ['semana', '15dias', 'curso', '30dias'];

// =====================================================================
// Entrada
// =====================================================================
function doGet(e) {
  var p = (e && e.parameter) || {};
  try {
    if (p.acao === 'ping') return json({ ok: true, versao: VERSAO_BACKEND });
    var c = lerConfig();
    return json({ ok: true, turma: TURMA, liberadas: c.liberadas, completo: c.completo, aulas: c.aulas, versao: VERSAO_BACKEND });
  } catch (err) {
    return json({ ok: false, erro: 'Falha no servidor.' });
  }
}

function doPost(e) {
  var d;
  try { d = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
  catch (err) { return json({ ok: false, erro: 'Pedido inválido.' }); }
  if (!d || typeof d !== 'object') return json({ ok: false, erro: 'Pedido inválido.' });
  var acao = String(d.acao || '');
  try {
    // Leituras: não precisam da fila
    if (acao === 'eu') return json(acaoEu(d));
    if (acao === 'estado') return json(acaoEstado(d));
    // Senhas e códigos: fila própria, para não travar a gravação da turma
    if (acao === 'entrar' || acao === 'prof_entrar') {
      var tl = LockService.getDocumentLock();
      if (tl && !tl.tryLock(15000)) return json({ ok: false, erro: 'Servidor ocupado. Tente de novo em instantes.' });
      try { return json(acao === 'entrar' ? acaoEntrar(d) : acaoProfEntrar(d)); }
      finally { if (tl) tl.releaseLock(); }
    }
    if (acao === 'prof_painel') return json(comProf(d, acaoPainel));
    if (acao === 'prof_parcial') return json(comProf(d, acaoParcial));
    // Gravações: fila da turma
    var lock = LockService.getScriptLock();
    if (acao === 'rascunho') {
      if (!lock.tryLock(8000)) return json({ ok: false, ocupado: true, erro: 'Servidor ocupado; o rascunho ficou guardado no aparelho.' });
    } else {
      lock.waitLock(60000);
    }
    try {
      if (acao === 'cadastrar') return json(acaoCadastrar(d));
      if (acao === 'sair') return json(acaoSair(d));
      if (acao === 'rascunho') return json(acaoRascunho(d));
      if (acao === 'enviar') return json(acaoEnviar(d));
      if (acao === 'prof_config') return json(comProf(d, acaoConfig));
      if (acao === 'prof_novo_codigo') return json(comProf(d, acaoNovoCodigo));
      if (acao === 'prof_sair') return json(acaoSair(d));
      return json({ ok: false, erro: 'Ação desconhecida.' });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    try { log('erro', '', acao, String(err && err.message || err).slice(0, 300), ''); } catch (e2) {}
    return json({ ok: false, erro: 'Falha no servidor. Tente de novo.' });
  }
}

// =====================================================================
// Identificação do aluno
// =====================================================================
function acaoCadastrar(d) {
  var req = idReq(d.req);
  if (!req) return { ok: false, erro: 'Pedido sem identificador.' };
  var cache = CacheService.getScriptCache();
  var antes = cache.get('cad_' + req);
  if (antes) return JSON.parse(antes); // reenvio do mesmo cadastro: devolve o mesmo resultado
  var nome = limpar(d.nome, 80).replace(/\s+/g, ' ');
  if (nome.length < 5 || nome.indexOf(' ') < 0) return { ok: false, erro: 'Digite o nome completo (nome e sobrenome).' };
  if (!/^[A-Za-zÀ-ÿ' .-]+$/.test(nome)) return { ok: false, erro: 'Use só letras no nome.' };
  var cfg = lerConfig();
  if (!cfg.codigoTurma || chave(d.codigoTurma) !== chave(cfg.codigoTurma)) {
    Utilities.sleep(1200);
    return { ok: false, erro: 'Código da turma incorreto. Confira no telão ou com o professor.' };
  }
  // Já entrou antes com este nome? Entra de novo na mesma conta, sem ID nem código.
  var ja = acharAlunoPorNome(nome);
  if (ja) {
    atualizarCampos('ALUNOS', ja._linha, { ultimo_acesso: agoraTxt() });
    var sj = novaSessao(ja.aluno_id, 'aluno', SESSAO_HORAS);
    log('login', ja.aluno_id, 'cadastrar', 'entrou pelo nome', req);
    var rj = { ok: true, aluno: { id: ja.aluno_id, nome: ja.nome, negocio: ja.negocio_id }, token: sj.token, expira: sj.expira, voltou: true };
    cache.put('cad_' + req, JSON.stringify(rj), 600);
    return rj;
  }
  var ids = coluna('ALUNOS', 'aluno_id');
  var id = '';
  for (var t = 0; t < 20 && (!id || ids.indexOf(id) >= 0); t++) id = 'G2-' + aleatorio(4, 'ACDEFGHJKMNPQRTUVWXY34679');
  var codigo = aleatorio(6, 'ACDEFGHJKMNPQRTUVWXY34679');
  var sal = Utilities.getUuid();
  var negocio = 'N-' + id.slice(3);
  var agora = agoraTxt();
  inserir('ALUNOS', [{ aluno_id: id, nome: nome, turma: TURMA, criado_em: agora, codigo_hash: hash(sal + '|' + codigo), codigo_sal: sal,
    situacao: 'ativo', ultimo_acesso: agora, negocio_id: negocio }]);
  inserir('NEGOCIOS', [{ negocio_id: negocio, aluno_id: id, nome: 'Comércio Nova Olinda', criado_em: agora,
    saldo_inicial: CASO.saldoInicial, vendas_realizadas: CASO.vendas, vendas_recebidas: CASO.recebidas, pagamentos: CASO.pagas,
    retiradas: CASO.retirada, saldo_registrado: '', a_receber: CASO.aReceber, a_pagar: '', versao: 1, atualizado_em: agora, situacao: 'ativo' }]);
  var s = novaSessao(id, 'aluno', SESSAO_HORAS);
  log('cadastro', id, 'cadastrar', 'novo aluno', req);
  var res = { ok: true, aluno: { id: id, nome: nome, negocio: negocio }, codigo: codigo, token: s.token, expira: s.expira };
  cache.put('cad_' + req, JSON.stringify(res), 600);
  return res;
}

function acaoEntrar(d) {
  var id = String(d.alunoId || '').toUpperCase().replace(/\s+/g, '').replace(/^G2(?!-)/, 'G2-');
  var codigo = String(d.codigo || '').toUpperCase().replace(/[\s-]+/g, '');
  if (!/^G2-[A-Z0-9]{4}$/.test(id) || !/^[A-Z0-9]{6}$/.test(codigo)) {
    Utilities.sleep(800);
    return { ok: false, erro: 'ID ou código em formato errado. O ID é parecido com G2-7KQ4 e o código tem 6 letras/números.' };
  }
  var cache = CacheService.getScriptCache();
  var kt = 'tent_' + id, n = parseInt(cache.get(kt) || '0', 10);
  if (n >= MAX_TENTATIVAS) return { ok: false, erro: 'Muitas tentativas erradas. Espere 10 minutos ou peça ajuda ao professor.' };
  var a = acharAluno(id);
  var ok = a && a.situacao === 'ativo' && hash(a.codigo_sal + '|' + codigo) === a.codigo_hash;
  if (!ok) {
    cache.put(kt, String(n + 1), 600);
    Utilities.sleep(1200);
    log('login_falhou', id, 'entrar', '', '');
    return { ok: false, erro: 'ID ou código não conferem. Confira o que você anotou.' };
  }
  cache.remove(kt);
  atualizarCampos('ALUNOS', a._linha, { ultimo_acesso: agoraTxt() });
  var s = novaSessao(id, 'aluno', SESSAO_HORAS);
  log('login', id, 'entrar', '', '');
  return { ok: true, aluno: { id: id, nome: a.nome, negocio: a.negocio_id }, token: s.token, expira: s.expira };
}

function acaoSair(d) {
  var s = sessao(d.token, null);
  if (s) { atualizarCampos('SESSOES', s._linha, { situacao: 'encerrada' }); log('sair', s.aluno_id, 'sair', s.tipo, ''); }
  return { ok: true };
}

function acaoEu(d) {
  var s = sessao(d.token, 'aluno');
  if (!s) return semSessao();
  var a = acharAluno(s.aluno_id);
  if (!a || a.situacao !== 'ativo') return semSessao();
  var prog = linhas('PROGRESSO').filter(function (p) { return p.aluno_id === a.aluno_id; }).map(function (p) {
    return { atv: p.atividade_id, situacao: p.situacao, versao: num(p.versao), nota: p.nota_melhor === '' ? null : num(p.nota_melhor), total: num(p.total), rascunho: !!p.rascunho };
  });
  var neg = linhas('NEGOCIOS').filter(function (x) { return x.aluno_id === a.aluno_id; })[0] || null;
  if (neg) neg = { id: neg.negocio_id, nome: neg.nome, saldoInicial: num(neg.saldo_inicial), saldoRegistrado: neg.saldo_registrado === '' ? null : num(neg.saldo_registrado),
    aReceber: neg.a_receber === '' ? null : num(neg.a_receber), aPagar: neg.a_pagar === '' ? null : num(neg.a_pagar), versao: num(neg.versao) };
  return { ok: true, aluno: { id: a.aluno_id, nome: a.nome, negocio: a.negocio_id }, progresso: prog, negocio: neg };
}

function acaoEstado(d) {
  var s = sessao(d.token, 'aluno');
  if (!s) return semSessao();
  var atv = String(d.atv || '');
  if (!ATIVIDADES[atv]) return { ok: false, erro: 'Atividade desconhecida.' };
  var p = acharProgresso(s.aluno_id, atv);
  var ult = null;
  if (p && num(p.versao) > 0) {
    var hist = linhas('ATIVIDADES').filter(function (r) { return r.aluno_id === s.aluno_id && r.atividade_id === atv && r.situacao === 'atual'; });
    if (hist.length) ult = { versao: num(hist[0].versao), dados: parseJ(hist[0].dados), nota: num(hist[0].nota), total: num(hist[0].total) };
  }
  return { ok: true, versao: p ? num(p.versao) : 0, situacao: p ? p.situacao : 'nao_iniciada', ultimo: ult,
    rascunho: p && p.rascunho ? parseJ(p.rascunho) : null, rascunhoEm: p ? p.rascunho_em : '' };
}

// =====================================================================
// Salvar: rascunho (automático) e envio (versão nova)
// =====================================================================
function acaoRascunho(d) {
  var s = sessao(d.token, 'aluno');
  if (!s) return semSessao();
  var atv = String(d.atv || '');
  if (!ATIVIDADES[atv]) return { ok: false, erro: 'Atividade desconhecida.' };
  var txt = JSON.stringify(limparObj(d.dados, 0));
  if (txt.length > 20000) return { ok: false, erro: 'Rascunho grande demais.' };
  var p = garantirProgresso(s.aluno_id, atv);
  var mud = { rascunho: txt, rascunho_em: agoraTxt() };
  if (p.situacao === 'nao_iniciada') mud.situacao = 'em_andamento';
  atualizarCampos('PROGRESSO', p._linha, mud);
  return { ok: true };
}

function acaoEnviar(d) {
  var s = sessao(d.token, 'aluno');
  if (!s) return semSessao();
  var atv = String(d.atv || ''), def = ATIVIDADES[atv];
  if (!def) return { ok: false, erro: 'Atividade desconhecida.' };
  var req = idReq(d.req);
  if (!req) return { ok: false, erro: 'Pedido sem identificador.' };
  // anti-duplicidade: o mesmo envio chegando duas vezes não vira duas versões
  var dup = linhas('ATIVIDADES').filter(function (r) { return r.req_id === req; })[0];
  if (dup) {
    if (dup.aluno_id !== s.aluno_id) return { ok: false, erro: 'Pedido inválido.' };
    return { ok: true, duplicado: true, versao: num(dup.versao), nota: num(dup.nota), total: num(dup.total) };
  }
  var cfg = lerConfig();
  if (cfg.liberadas.indexOf(atv) < 0 && cfg.aulas.indexOf(def.aula) < 0) return { ok: false, erro: 'Esta atividade ainda não foi liberada pelo professor.' };
  var al = acharAluno(s.aluno_id);
  if (!al || al.situacao !== 'ativo') return semSessao();
  var p = garantirProgresso(s.aluno_id, atv);
  var atual = num(p.versao), base = Number(d.base);
  if (!isFinite(base) || base !== atual) {
    return { ok: false, conflito: true, versao: atual, erro: 'Esta atividade foi enviada de outro aparelho. Carregamos a versão mais recente.' };
  }
  var r = CORRIGIR[atv](d.dados);
  if (r.erro) return { ok: false, erro: r.erro };
  var neg = al.negocio_id, v = atual + 1, agora = agoraTxt();
  // histórico: a versão anterior continua na planilha, marcada como substituída
  marcarSubstituidas('ATIVIDADES', s.aluno_id, atv);
  inserir('ATIVIDADES', [{ registro_id: novoId('AT'), aluno_id: s.aluno_id, negocio_id: neg, atividade_id: atv, data_hora: agora, versao: v,
    situacao: 'atual', req_id: req, nota: r.nota, total: def.total, dados: JSON.stringify(r.dados), respostas: JSON.stringify(r.respostas || {}) }]);
  if (r.dominio) {
    marcarSubstituidas(r.dominio.aba, s.aluno_id, atv);
    inserir(r.dominio.aba, r.dominio.linhas.map(function (l) {
      var o = { registro_id: novoId(r.dominio.aba.slice(0, 2)), aluno_id: s.aluno_id, negocio_id: neg, atividade_id: atv, data_hora: agora, versao: v, situacao: 'atual' };
      Object.keys(l).forEach(function (k) { o[k] = l[k]; });
      return o;
    }));
  }
  if (r.negocio) atualizarNegocio(s.aluno_id, r.negocio, agora);
  var melhor = p.nota_melhor === '' ? r.nota : Math.max(num(p.nota_melhor), r.nota);
  atualizarCampos('PROGRESSO', p._linha, { situacao: 'concluida', versao: v, nota_primeira: p.nota_primeira === '' ? r.nota : p.nota_primeira,
    nota_melhor: melhor, total: def.total, atualizado_em: agora, rascunho: '', rascunho_em: '' });
  log('envio', s.aluno_id, 'enviar', atv + ' v' + v + ' nota ' + r.nota, req);
  CacheService.getScriptCache().remove('parcial_' + atv);
  return { ok: true, versao: v, nota: r.nota, total: def.total, resultado: r.resultado || null };
}

// =====================================================================
// Correção no servidor (não confia em nota nem em total vindos do site)
// Cada função devolve {nota, dados, respostas (para o parcial), dominio, negocio, resultado} ou {erro}
// =====================================================================
var CORRIGIR = {
  a1diag: function (d) {
    if (!d || DIAG_PERFIS.indexOf(d.perfil) < 0) return { erro: 'Escolha a sua situação.' };
    var r = d.r || {}, pont = 0, resp = { perfil: d.perfil }, atencao = [];
    for (var i = 0; i < 8; i++) {
      var v = r['q' + i];
      if (v !== 0 && v !== 1 && v !== 2) return { erro: 'Responda as 8 frases.' };
      var bom = DIAG_INV[i] ? 2 - v : v;
      pont += bom; resp['q' + i] = ['Nunca', 'Às vezes', 'Sempre'][v];
      if (bom === 0) atencao.push(DIAG_TXT[i]);
    }
    var faixa = pont <= 6 ? 'Alerta' : pont <= 11 ? 'Atenção' : 'Bom caminho';
    return { nota: pont, dados: { perfil: d.perfil, r: r }, respostas: resp,
      dominio: { aba: 'DIAGNOSTICO', linhas: [{ perfil: d.perfil, pontuacao: pont, faixa: faixa, respostas: JSON.stringify(r), atencao: atencao.join('; ') }] },
      resultado: { pontuacao: pont, faixa: faixa } };
  },
  a1class: function (d) {
    var r = (d && d.r) || {}, nota = 0, resp = {}, lin = [];
    for (var i = 0; i < CLASS_ITENS.length; i++) {
      var v = r['i' + i];
      if (v !== 'pf' && v !== 'pj') return { erro: 'Classifique as 10 movimentações.' };
      var ok = v === CLASS_ITENS[i][1]; if (ok) nota++;
      resp['i' + i] = v;
      lin.push({ item: i + 1, descricao: CLASS_ITENS[i][0], resposta: v.toUpperCase(), correta: CLASS_ITENS[i][1].toUpperCase(), acertou: ok ? 'SIM' : 'NÃO' });
    }
    return { nota: nota, dados: { r: r }, respostas: resp, dominio: { aba: 'CLASSIFICACAO', linhas: lin }, resultado: { acertos: nota } };
  },
  a1ret: function (d) {
    if (!d) return { erro: 'Dados inválidos.' };
    var ret = Number(d.retirada);
    if (!isFinite(ret) || ret < 0 || ret > RET_CAIXA || Math.round(ret * 100) !== ret * 100) return { erro: 'Valor de retirada inválido.' };
    if (RET_FORMAS.indexOf(d.forma) < 0 || RET_LUCRO.indexOf(d.lucro) < 0) return { erro: 'Responda as duas perguntas.' };
    var proj = semanaRet(ret);
    var nota = (proj.menor >= 0 ? 1 : 0) + (d.lucro === 'nao' ? 1 : 0) + (d.forma === 'prolabore' ? 1 : 0);
    var res = { menor: proj.menor, diaMenor: proj.diaMenor, falta: proj.menor < 0 };
    return { nota: nota, dados: { retirada: ret, forma: d.forma, lucro: d.lucro }, respostas: { faixa: faixaRet(ret), forma: d.forma, lucro: d.lucro },
      dominio: { aba: 'SIMULACOES', linhas: [{ simulador: 'retirada_do_dono', parametros: JSON.stringify({ retirada: ret, forma: d.forma, lucro: d.lucro }), resultado: JSON.stringify(res) }] },
      resultado: res };
  },
  a1mov: function (d) {
    var t = (d && d.t) || {}, nota = 0, resp = {}, lin = [];
    var ent = 0, sai = 0, ret = 0;
    for (var i = 0; i < MOV_ITENS.length; i++) {
      var v = t['i' + i];
      if (['e', 's', 'r', 'n'].indexOf(v) < 0) return { erro: 'Registre as 12 movimentações.' };
      var ok = v === MOV_ITENS[i][2]; if (ok) nota++;
      resp['i' + i] = v;
      if (v === 'e') ent += MOV_ITENS[i][1]; else if (v === 's') sai += MOV_ITENS[i][1]; else if (v === 'r') ret += MOV_ITENS[i][1];
      lin.push({ item: i + 1, descricao: MOV_ITENS[i][0], valor: MOV_ITENS[i][1], tipo_informado: NOME_MOV[v], tipo_correto: NOME_MOV[MOV_ITENS[i][2]],
        acertou: ok ? 'SIM' : 'NÃO', afeta_caixa: v === 'n' ? 'NÃO' : 'SIM' });
    }
    var saldo = Number(d.saldo);
    if (!isFinite(saldo) || Math.abs(saldo) > 1e7) return { erro: 'Digite o saldo final.' };
    var saldoCerto = Math.abs(saldo - CASO.saldoFinal) < 0.005;
    if (saldoCerto) nota++;
    resp.saldo = String(Math.round(saldo * 100) / 100);
    var saldoReg = CASO.saldoInicial + ent - sai - ret;
    return { nota: nota, dados: { t: t, saldo: saldo }, respostas: resp, dominio: { aba: 'MOVIMENTACOES', linhas: lin },
      negocio: { saldo_registrado: saldoReg, vendas_recebidas: ent, pagamentos: sai, retiradas: ret },
      resultado: { acertos: nota, saldoCerto: saldoCerto, saldoRegistrado: saldoReg } };
  },
  a1contas: function (d) {
    var c = (d && d.c) || [], nota = 0, resp = {}, lin = [], aRec = 0, aPag = 0;
    if (!Array.isArray(c) || c.length !== CONTAS_DOCS.length) return { erro: 'Cadastre os 7 documentos.' };
    for (var i = 0; i < CONTAS_DOCS.length; i++) {
      var x = c[i] || {}, tp = x.tipo, val = Number(x.valor), dia = Number(x.dia), g = CONTAS_DOCS[i];
      if ((tp !== 'p' && tp !== 'r') || !isFinite(val) || val <= 0 || val > 1e6 || !(dia >= 1 && dia <= 31 && Math.floor(dia) === dia))
        return { erro: 'Complete tipo, valor e dia de vencimento dos 7 documentos.' };
      var ok = tp === g[1] && Math.abs(val - g[2]) < 0.005 && dia === g[3]; if (ok) nota++;
      if (tp === 'r') aRec += val; else aPag += val;
      resp['d' + i] = ok ? 'certo' : 'errado';
      lin.push({ documento: i + 1, descricao: g[0], tipo_informado: tp === 'p' ? 'PAGAR' : 'RECEBER', valor_informado: val, dia_informado: dia,
        tipo_correto: g[1] === 'p' ? 'PAGAR' : 'RECEBER', valor_correto: g[2], dia_correto: g[3], acertou: ok ? 'SIM' : 'NÃO' });
    }
    var proj = projetar(CONTAS_SALDO_HOJE, false);
    var dm = Number(d.diaMenor), vm = Number(d.menor);
    var okDia = dm === proj.diaMenor, okVal = isFinite(vm) && Math.abs(vm - proj.menor) < 0.005;
    if (okDia) nota++; if (okVal) nota++;
    resp.diaMenor = String(dm); resp.menor = String(vm);
    return { nota: nota, dados: { c: c, diaMenor: dm, menor: vm }, respostas: resp, dominio: { aba: 'CONTAS', linhas: lin },
      negocio: { a_receber: aRec, a_pagar: aPag },
      resultado: { acertos: nota, diaMenor: proj.diaMenor, menor: proj.menor, aReceber: aRec, aPagar: aPag } };
  },
  a1comp: function (d) {
    var ac = (d && d.acoes) || [];
    if (!Array.isArray(ac) || ac.length < 1 || ac.length > 3) return { erro: 'Escolha de 1 a 3 ações.' };
    var lin = [], resp = { acoes: [] };
    for (var i = 0; i < ac.length; i++) {
      var x = ac[i] || {};
      if (COMP_ACOES.indexOf(x.k) < 0 || COMP_PRAZOS.indexOf(x.prazo) < 0) return { erro: 'Escolha a ação e o prazo.' };
      resp.acoes.push(x.k);
      lin.push({ acao: x.k, prazo: x.prazo, indicador: limpar(d.indicador, 300), observacao: limpar(d.frase, 300) });
    }
    if (limpar(d.indicador, 300).length < 8) return { erro: 'Escreva como você vai saber que cumpriu.' };
    return { nota: 1, dados: { acoes: ac, indicador: limpar(d.indicador, 300), frase: limpar(d.frase, 300) }, respostas: resp,
      dominio: { aba: 'PLANO_ACAO', linhas: lin } };
  },
  a1aval: function (d) {
    var r = (d && d.r) || {}, nota = 0, resp = {};
    for (var i = 0; i < AVAL_CERTAS.length; i++) {
      var v = r['q' + i];
      if (!(typeof v === 'number' && v >= 0 && v < AVAL_NOPC[i] && Math.floor(v) === v)) return { erro: 'Responda as 8 questões.' };
      if (v === AVAL_CERTAS[i]) nota++;
      resp['q' + i] = String(v);
    }
    return { nota: nota, dados: { r: r }, respostas: resp, resultado: { acertos: nota } };
  },
  a2mexe: function (d) { return corrigirQuiz('a2mexe', d); },
  a2maq: function (d) { return corrigirQuiz('a2maq', d); },
  a2ciclo: function (d) { return corrigirQuiz('a2ciclo', d); },
  a2aval: function (d) { return corrigirQuiz('a2aval', d); },
  a2livro: function (d) {
    var t = (d && d.t) || {}, nota = 0, resp = {}, lin = [];
    for (var i = 0; i < A2_LIVRO.length; i++) {
      var v = t['i' + i];
      if (['e', 's', 'r', 'n'].indexOf(v) < 0) return { erro: 'Registre as 16 movimentações.' };
      var ok = v === A2_LIVRO[i][2]; if (ok) nota++;
      resp['i' + i] = v;
      lin.push({ item: i + 1, descricao: A2_LIVRO[i][0], valor: A2_LIVRO[i][1], tipo_informado: NOME_MOV[v], tipo_correto: NOME_MOV[A2_LIVRO[i][2]],
        acertou: ok ? 'SIM' : 'NÃO', afeta_caixa: v === 'n' ? 'NÃO' : 'SIM' });
    }
    var saldo = Number(d.saldo), menor = Number(d.menor);
    if (!isFinite(saldo) || Math.abs(saldo) > 1e7 || !isFinite(menor) || Math.abs(menor) > 1e7) return { erro: 'Digite o saldo de 10/02 e o menor saldo.' };
    var okS = Math.abs(saldo - A2_LIVRO_SALDO) < 0.005, okM = Math.abs(menor - A2_LIVRO_MENOR) < 0.005;
    if (okS) nota++; if (okM) nota++;
    resp.saldo = String(Math.round(saldo * 100) / 100); resp.menor = String(Math.round(menor * 100) / 100);
    return { nota: nota, dados: { t: t, saldo: saldo, menor: menor }, respostas: resp, dominio: { aba: 'MOVIMENTACOES', linhas: lin },
      resultado: { acertos: nota, saldoCerto: okS, menorCerto: okM } };
  },
  a3cmv: function (d) { return corrigirQuiz('a3cmv', d); },
  // Bazar Estrela: cartão 4%, imposto 6%, fixas 20%, lucro 20% → divisor 0,50. 12 pontos, tolerância ±0,05.
  a3ficha: function (d) {
    d = d || {};
    var c = d.c || {}, p = d.p || {}, nota = 0, resp = {}, lin = [], cc = {}, pp = {};
    function lido(v) { if (v === '' || v === null || v === undefined) return NaN; var n = Number(v); return isFinite(n) && Math.abs(n) <= 1e6 ? n : NaN; }
    function certo(v, g) { return Math.abs(v - g) <= 0.05 + 1e-9; }
    var campos = [];
    for (var i = 0; i < A3_FICHA.length; i++) { var k = A3_FICHA[i][0]; campos.push(lido(c[k]), lido(p[k])); }
    var div = lido(d.div), d1 = lido(d.d1), d2 = lido(d.d2), d3 = lido(d.d3);
    if (campos.some(function (x) { return isNaN(x); }) || [div, d1, d2, d3].some(function (x) { return isNaN(x); }))
      return { erro: 'Preencha custo e preço de A a D, o divisor e os valores de D1, D2 e D3.' };
    if (div > 1) div = div / 100;   // quem digitou 50 (%) também acertou o divisor
    for (var j = 0; j < A3_FICHA.length; j++) {
      var it = A3_FICHA[j], ci = campos[2 * j], pi = campos[2 * j + 1], okC = certo(ci, it[1]), okP = certo(pi, it[2]);
      if (okC) nota++; if (okP) nota++; cc[it[0]] = ci; pp[it[0]] = pi;
      resp['c' + it[0]] = String(ci); resp['p' + it[0]] = String(pi);
      lin.push({ item: it[0] + ' · ' + it[3], custo_informado: ci, preco_informado: pi, custo_correto: it[1], preco_correto: it[2], acertou: okC && okP ? 'SIM' : 'NÃO', observacao: '' });
    }
    var j1 = limpar(d.j1, 300), j3 = limpar(d.j3, 300), jl = limpar(d.jl, 300);
    var okDiv = certo(div, 0.5), ok1 = certo(d1, 5.40), ok2 = certo(d2, 107.14), ok3 = certo(d3, 14.25);
    nota += (okDiv ? 1 : 0) + (ok1 ? 1 : 0) + (ok2 ? 1 : 0) + (ok3 ? 1 : 0);
    resp.div = String(div); resp.d1 = String(d1); resp.d2 = String(d2); resp.d3 = String(d3);
    lin.push({ item: 'divisor', custo_informado: '', preco_informado: div, custo_correto: '', preco_correto: 0.5, acertou: okDiv ? 'SIM' : 'NÃO', observacao: '' });
    lin.push({ item: 'D1 · lucro do panetone a 42,00', custo_informado: '', preco_informado: d1, custo_correto: '', preco_correto: 5.40, acertou: ok1 ? 'SIM' : 'NÃO', observacao: j1 });
    lin.push({ item: 'D2 · preço mínimo da cesta', custo_informado: '', preco_informado: d2, custo_correto: '', preco_correto: 107.14, acertou: ok2 ? 'SIM' : 'NÃO', observacao: '' });
    lin.push({ item: 'D3 · lucro por cesta com 15% de desconto', custo_informado: '', preco_informado: d3, custo_correto: '', preco_correto: 14.25, acertou: ok3 ? 'SIM' : 'NÃO', observacao: j3 });
    if (jl) lin.push({ item: 'extra · custo × 2 da Dona Lúcia', custo_informado: '', preco_informado: '', custo_correto: '', preco_correto: '', acertou: '', observacao: jl });
    return { nota: nota, dados: { c: cc, p: pp, div: div, d1: d1, d2: d2, d3: d3, j1: j1, j3: j3, jl: jl }, respostas: resp,
      dominio: { aba: 'PRECOS', linhas: lin }, resultado: { acertos: nota } };
  },
  a3preco: function (d) { return corrigirQuiz('a3preco', d); },
  a3aval: function (d) { return corrigirQuiz('a3aval', d); },
  a3class: function (d) {
    var t = (d && d.t) || {}, nota = 0, resp = {}, cls = [];
    for (var i = 0; i < A3_CLASS.length; i++) {
      var v = t['i' + i];
      if (A3_TIPOS.indexOf(v) < 0) return { erro: 'Classifique as ' + A3_CLASS.length + ' fichas.' };
      if (v === A3_CLASS[i][2]) nota++;
      resp['i' + i] = v; cls.push({ ficha: A3_CLASS[i][0], valor: A3_CLASS[i][1], informado: v, correto: A3_CLASS[i][2] });
    }
    var tv = Number(d.tv), tf = Number(d.tf);
    if (!isFinite(tv) || Math.abs(tv) > 1e7 || !isFinite(tf) || Math.abs(tf) > 1e7) return { erro: 'Digite o total dos variáveis e o dos fixos.' };
    var okV = Math.abs(tv - A3_VAR) < 0.005, okF = Math.abs(tf - A3_FIX) < 0.005;
    if (okV) nota++; if (okF) nota++;
    resp.tv = String(Math.round(tv * 100) / 100); resp.tf = String(Math.round(tf * 100) / 100);
    return { nota: nota, dados: { t: t, tv: tv, tf: tf }, respostas: resp,
      dominio: { aba: 'CUSTOS', linhas: [{ dados: JSON.stringify({ mes: 'dezembro', classificacao: cls, variaveis: tv, fixas: tf }) }] },
      resultado: { acertos: nota, variaveisCerto: okV, fixasCerto: okF } };
  },
  a5cred: function (d) { return corrigirQuiz('a5cred', d); },
  a5giro: function (d) { return corrigirQuiz('a5giro', d); },
  a5aval: function (d) { return corrigirQuiz('a5aval', d); },
  a5dec: function (d) {
    if (!d || A5_ESC.indexOf(d.esc) < 0 || A5_IND.indexOf(d.ind) < 0) return { erro: 'Escolha uma decisão e um indicador.' };
    var mud = limpar(d.mud, 300);
    if (mud.length < 5) return { erro: 'Complete a frase: eu mudaria de ideia se…' };
    var nota = d.ind !== 'juros' ? 1 : 0;
    return { nota: nota, dados: { esc: d.esc, ind: d.ind, mud: mud }, respostas: { esc: d.esc, ind: d.ind },
      dominio: { aba: 'SIMULACOES', linhas: [{ simulador: 'expositor_decisao', parametros: JSON.stringify({ decisao: d.esc, indicador: d.ind }), resultado: JSON.stringify({ mudaria_se: mud }) }] },
      resultado: { acertos: nota } };
  },
  a5plano: function (d) {
    var p = {};
    A5_PLANO.forEach(function (k) { p[k] = limpar(d && d[k], k.charAt(0) === 'c' && k.length === 2 ? 40 : 120); });
    if (['oque', 'quanto', 'ate', 'medir'].some(function (k) { return p[k].length < 2; })) return { erro: 'Complete a meta: o quê, quanto, até quando e como medir.' };
    if (p.a1.length < 3) return { erro: 'Escreva pelo menos a ação 1.' };
    if (p.ind.length < 3) return { erro: 'Escreva o indicador que você vai acompanhar.' };
    var meta = 'Meta: ' + p.oque + ' · ' + p.quanto + ' · até ' + p.ate + ' · medir: ' + p.medir + (p.rev ? ' · revisão: ' + p.rev : ''), lin = [];
    [1, 2, 3].forEach(function (k) { if (p['a' + k]) lin.push({ acao: p['a' + k], prazo: p['q' + k], indicador: p.ind, observacao: (meta + (p['c' + k] ? ' · custo: ' + p['c' + k] : '')).slice(0, 300) }); });
    return { nota: 1, dados: p, respostas: { acoes: String(lin.length) }, dominio: { aba: 'PLANO_ACAO', linhas: lin }, resultado: { acoes: lin.length } };
  },
  a4luc: function (d) { return corrigirQuiz('a4luc', d); },
  a4ind: function (d) { return corrigirQuiz('a4ind', d); },
  a4aval: function (d) { return corrigirQuiz('a4aval', d); },
  a4dre: function (d) {
    var t = (d && d.t) || {}, nota = 0, resp = {}, fichas = [];
    for (var i = 0; i < A4_DRE.length; i++) {
      var v = t['i' + i];
      if (v !== 'd' && v !== 'f') return { erro: 'Decida as ' + A4_DRE.length + ' fichas.' };
      if (v === A4_DRE[i][2]) nota++;
      resp['i' + i] = v; fichas.push({ ficha: A4_DRE[i][0], valor: A4_DRE[i][1], informado: v === 'd' ? 'DRE' : 'FORA', correto: A4_DRE[i][2] === 'd' ? 'DRE' : 'FORA' });
    }
    var mc = Number(d.mc), lu = Number(d.luc);
    if (!isFinite(mc) || Math.abs(mc) > 1e7 || !isFinite(lu) || Math.abs(lu) > 1e7) return { erro: 'Digite a margem de contribuição e o lucro.' };
    var okM = Math.abs(mc - A4_MC) < 0.005, okL = Math.abs(lu - A4_LUCRO) < 0.005;
    if (okM) nota++; if (okL) nota++;
    resp.mc = String(Math.round(mc * 100) / 100); resp.luc = String(Math.round(lu * 100) / 100);
    return { nota: nota, dados: { t: t, mc: mc, luc: lu }, respostas: resp,
      dominio: { aba: 'DRE', linhas: [{ dados: JSON.stringify({ mes: 'dezembro', fichas: fichas, margem_contribuicao: mc, lucro: lu }) }] },
      resultado: { acertos: nota, mcCerta: okM, lucroCerto: okL } };
  },
  a4dec: function (d) {
    if (!d || A4_DEC_ACOES.indexOf(d.acao) < 0 || A4_DEC_IND.indexOf(d.ind) < 0) return { erro: 'Escolha uma ação e um indicador.' };
    var mud = limpar(d.mud, 300);
    if (mud.length < 5) return { erro: 'Complete a frase: eu mudaria de ideia se…' };
    var nota = (d.acao !== 'prazo' ? 1 : 0) + (d.ind !== 'total' ? 1 : 0);
    return { nota: nota, dados: { acao: d.acao, ind: d.ind, mud: mud }, respostas: { acao: d.acao, ind: d.ind },
      dominio: { aba: 'INDICADORES', linhas: [{ dados: JSON.stringify({ decisao: 'mercadinho_quer_prazo', acao: d.acao, indicador: d.ind, mudaria_se: mud }) }] },
      resultado: { acertos: nota } };
  },
  a2dec: function (d) {
    if (!d || A2_DEC_ACOES.indexOf(d.acao) < 0 || A2_DEC_IND.indexOf(d.ind) < 0) return { erro: 'Escolha uma ação e um indicador.' };
    var nota = (d.acao !== 'nada' ? 1 : 0) + (d.ind !== 'vendas' ? 1 : 0);
    return { nota: nota, dados: { acao: d.acao, ind: d.ind }, respostas: { acao: d.acao, ind: d.ind },
      dominio: { aba: 'FLUXO_CAIXA', linhas: [{ dados: JSON.stringify({ decisao: 'mercadinho_atrasou', acao: d.acao, indicador: d.ind }) }] },
      resultado: { acertos: nota } };
  }
};
// questionário de múltipla escolha: vale a primeira resposta de cada questão
function corrigirQuiz(id, d) {
  var g = A2_QUIZ[id] || A3_QUIZ[id] || A4_QUIZ[id] || A5_QUIZ[id], r = (d && d.r) || {}, nota = 0, resp = {};
  for (var i = 0; i < g.certas.length; i++) {
    var v = r['q' + i];
    if (!(typeof v === 'number' && v >= 0 && v < g.nopc[i] && Math.floor(v) === v)) return { erro: 'Responda as ' + g.certas.length + ' questões.' };
    if (v === g.certas[i]) nota++;
    resp['q' + i] = String(v);
  }
  return { nota: nota, dados: { r: r }, respostas: resp, resultado: { acertos: nota } };
}
var NOME_MOV = { e: 'Entrada', s: 'Saída da empresa', r: 'Retirada do dono', n: 'Não mexe no caixa agora' };

function faixaRet(v) { return v === 0 ? 'zero' : v <= 300 ? 'ate300' : v <= 600 ? 'ate600' : v <= 1000 ? 'ate1000' : 'mais1000'; }
function semanaRet(ret) {
  var s = RET_CAIXA - ret, menor = s, diaMenor = 'segunda';
  RET_SEMANA.forEach(function (d) { s += d[1]; if (s < menor) { menor = s; diaMenor = d[0]; } });
  return { menor: menor, diaMenor: diaMenor, final: s };
}

// Saldo dia a dia em janeiro, a partir do saldo de hoje (31/12)
function projetar(saldoHoje, atrasaMercadinho) {
  var ev = CONTAS_DOCS.map(function (g) { return { dia: (atrasaMercadinho && g[0].indexOf('Mercadinho') >= 0) ? 26 : g[3], v: g[1] === 'r' ? g[2] : -g[2] }; });
  ev.sort(function (a, b) { return a.dia - b.dia || b.v - a.v; });
  var s = saldoHoje, menor = saldoHoje, diaMenor = 0;
  ev.forEach(function (e) { s = Math.round((s + e.v) * 100) / 100; if (s < menor) { menor = s; diaMenor = e.dia; } });
  return { menor: menor, diaMenor: diaMenor, final: s };
}

function atualizarNegocio(alunoId, mud, agora) {
  var l = linhas('NEGOCIOS').filter(function (x) { return x.aluno_id === alunoId && x.situacao === 'ativo'; })[0];
  if (!l) return;
  // operação financeira: guarda a versão anterior (linha copiada como "substituida") e atualiza a atual
  var antiga = {}; ABAS.NEGOCIOS.forEach(function (k) { antiga[k] = l[k]; });
  antiga.situacao = 'substituida';
  inserir('NEGOCIOS', [antiga]);
  mud.versao = num(l.versao) + 1; mud.atualizado_em = agora;
  atualizarCampos('NEGOCIOS', l._linha, mud);
}

// =====================================================================
// Professor
// =====================================================================
function acaoProfEntrar(d) {
  var cfg = lerConfig();
  var ok = cfg.senha && String(d.senha || '') === cfg.senha;
  if (!ok) { Utilities.sleep(1500); log('prof_falhou', '', 'prof_entrar', '', ''); return { ok: false, erro: 'Senha incorreta.' }; }
  var s = novaSessao('PROFESSOR', 'prof', SESSAO_PROF_HORAS);
  log('prof_login', '', 'prof_entrar', '', '');
  return { ok: true, token: s.token, expira: s.expira, liberadas: cfg.liberadas, completo: cfg.completo, aulas: cfg.aulas };
}
function comProf(d, f) {
  var s = sessao(d.token, 'prof');
  if (!s) return { ok: false, semSessao: true, erro: 'Entre de novo como professor.' };
  return f(d, s);
}
function acaoConfig(d) {
  if (!Array.isArray(d.liberadas) || typeof d.completo !== 'boolean') return { ok: false, erro: 'Valores inválidos.' };
  var lib = Object.keys(ATIVIDADES).filter(function (a) { return d.liberadas.indexOf(a) >= 0; });
  // aulas liberadas para os alunos estudarem (versão de estudo). "completo" continua = Aula 1 liberada (compatibilidade).
  var aulas;
  if (Array.isArray(d.aulas)) aulas = AULAS_EXISTENTES.filter(function (n) { return d.aulas.indexOf(n) >= 0; });
  else aulas = lerConfig().aulas.filter(function (n) { return n !== 1; }).concat(d.completo ? [1] : []).sort();
  gravarConfig('liberadas', lib.length ? lib.join(',') : '-');
  // separador '; ' para a planilha (pt-BR) não transformar "2,3" no número 2,3
  gravarConfig('aulas_liberadas', aulas.length ? aulas.join('; ') : '-');
  gravarConfig('completo', aulas.indexOf(1) >= 0 ? 'SIM' : 'NÃO');
  log('prof', '', 'config', lib.join(',') + ' aulas=' + aulas.join(','), '');
  var c = lerConfig();
  return { ok: true, liberadas: c.liberadas, completo: c.completo, aulas: c.aulas };
}
function acaoNovoCodigo(d) {
  var a = acharAluno(String(d.alunoId || '').toUpperCase());
  if (!a) return { ok: false, erro: 'Aluno não encontrado.' };
  var codigo = aleatorio(6, 'ACDEFGHJKMNPQRTUVWXY34679'), sal = Utilities.getUuid();
  atualizarCampos('ALUNOS', a._linha, { codigo_hash: hash(sal + '|' + codigo), codigo_sal: sal });
  // encerra as sessões abertas desse aluno (ex.: celular perdido ou compartilhado)
  linhas('SESSOES').forEach(function (x) { if (x.aluno_id === a.aluno_id && x.situacao === 'ativa') atualizarCampos('SESSOES', x._linha, { situacao: 'encerrada' }); });
  CacheService.getScriptCache().remove('tent_' + a.aluno_id);
  log('prof', a.aluno_id, 'novo_codigo', '', '');
  return { ok: true, alunoId: a.aluno_id, nome: a.nome, codigo: codigo };
}
function acaoPainel() {
  var alunos = linhas('ALUNOS'), prog = linhas('PROGRESSO'), hist = linhas('ATIVIDADES').filter(function (r) { return r.situacao === 'atual'; });
  var lista = alunos.map(function (a) {
    var p = {};
    prog.filter(function (x) { return x.aluno_id === a.aluno_id; }).forEach(function (x) {
      p[x.atividade_id] = { s: x.situacao, n1: x.nota_primeira === '' ? null : num(x.nota_primeira), n: x.nota_melhor === '' ? null : num(x.nota_melhor), t: num(x.total), v: num(x.versao) };
    });
    return { id: a.aluno_id, nome: a.nome, criado: a.criado_em, ultimo: a.ultimo_acesso, situacao: a.situacao, p: p };
  });
  // questões com mais erros (primeira resposta de cada aluno não está guardada à parte: usa a versão atual)
  var erros = {};
  hist.forEach(function (r) {
    var resp = parseJ(r.respostas) || {};
    if (r.atividade_id === 'a1aval') Object.keys(resp).forEach(function (k) { var q = +k.slice(1); erros['a1aval|' + q] = erros['a1aval|' + q] || { e: 0, n: 0 }; erros['a1aval|' + q].n++; if (+resp[k] !== AVAL_CERTAS[q]) erros['a1aval|' + q].e++; });
    if (r.atividade_id === 'a1class') Object.keys(resp).forEach(function (k) { var q = +k.slice(1); erros['a1class|' + q] = erros['a1class|' + q] || { e: 0, n: 0 }; erros['a1class|' + q].n++; if (resp[k] !== CLASS_ITENS[q][1]) erros['a1class|' + q].e++; });
    if (r.atividade_id === 'a1mov') Object.keys(resp).forEach(function (k) { if (k.charAt(0) !== 'i') return; var q = +k.slice(1); erros['a1mov|' + q] = erros['a1mov|' + q] || { e: 0, n: 0 }; erros['a1mov|' + q].n++; if (resp[k] !== MOV_ITENS[q][2]) erros['a1mov|' + q].e++; });
  });
  var atv = Object.keys(ATIVIDADES).map(function (k) { return { id: k, aula: ATIVIDADES[k].aula, titulo: ATIVIDADES[k].titulo, total: ATIVIDADES[k].total }; });
  return { ok: true, geradoEm: agoraTxt(), atividades: atv, alunos: lista, erros: erros, config: lerConfig().publico };
}
function acaoParcial(d) {
  var atv = String(d.atv || '');
  if (!ATIVIDADES[atv]) return { ok: false, erro: 'Atividade desconhecida.' };
  var cache = CacheService.getScriptCache(), g = cache.get('parcial_' + atv);
  if (g) return JSON.parse(g);
  var n = 0, k = {};
  linhas('ATIVIDADES').forEach(function (r) {
    if (r.atividade_id !== atv || r.situacao !== 'atual') return;
    var resp = parseJ(r.respostas); if (!resp) return;
    n++;
    Object.keys(resp).forEach(function (p) {
      var v = resp[p], l = Array.isArray(v) ? v : [v];
      if (!k[p]) k[p] = { total: 0, c: {} };
      k[p].total++;
      l.forEach(function (x) { x = String(x); k[p].c[x] = (k[p].c[x] || 0) + 1; });
    });
  });
  var res = n < MIN_PARCIAL ? { ok: true, n: n, poucos: true, min: MIN_PARCIAL } : { ok: true, n: n, k: k };
  cache.put('parcial_' + atv, JSON.stringify(res), 4);
  return res;
}

// =====================================================================
// Sessões
// =====================================================================
function novaSessao(alunoId, tipo, horas) {
  var token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  var expira = Date.now() + horas * 3600 * 1000;
  inserir('SESSOES', [{ sessao_id: novoId('SE'), aluno_id: alunoId, tipo: tipo, token_hash: hash(token), criada_em: agoraTxt(), expira_em_ms: expira, situacao: 'ativa' }]);
  return { token: token, expira: expira };
}
function sessao(token, tipo) {
  token = String(token || '');
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  var h = hash(token), agora = Date.now();
  var s = linhas('SESSOES').filter(function (x) { return x.token_hash === h; })[0];
  if (!s || s.situacao !== 'ativa' || num(s.expira_em_ms) < agora) return null;
  if (tipo && s.tipo !== tipo) return null;
  return s;
}
function semSessao() { return { ok: false, semSessao: true, erro: 'Sua sessão terminou. Entre de novo com o seu ID e código.' }; }

// =====================================================================
// CONFIG
// =====================================================================
function lerConfig() {
  var m = {};
  linhas('CONFIG').forEach(function (l) { m[String(l.chave)] = l.valor; });
  var lib = String(m.liberadas || '').toLowerCase().split(/[\s,;]+/);
  var completo = chave(m.completo) === 'sim';
  // "2,3" gravado como texto pode ter virado o número 2.3 na planilha: o ponto também separa
  // aulas_liberadas ausente (planilha antiga) => só a Aula 1, se "completo" = SIM
  var temAulas = Object.prototype.hasOwnProperty.call(m, 'aulas_liberadas') && String(m.aulas_liberadas).trim() !== '';
  var au = temAulas ? String(m.aulas_liberadas).split(/[\s,;.]+/).filter(Boolean).map(Number) : (completo ? [1] : []);
  var c = {
    senha: String(m.senha_professor || '').trim(),
    codigoTurma: String(m.codigo_turma || '').trim(),
    liberadas: Object.keys(ATIVIDADES).filter(function (a) { return lib.indexOf(a) >= 0; }),
    completo: completo,
    aulas: AULAS_EXISTENTES.filter(function (n) { return au.indexOf(n) >= 0; })
  };
  c.publico = { liberadas: c.liberadas, completo: c.completo, aulas: c.aulas };
  return c;
}
function gravarConfig(k, v) {
  var l = linhas('CONFIG').filter(function (x) { return x.chave === k; })[0];
  if (l) atualizarCampos('CONFIG', l._linha, { valor: v });
  else inserir('CONFIG', [{ chave: k, valor: v, descricao: '' }]);
}

// =====================================================================
// Camada da planilha (só estas funções tocam no SpreadsheetApp)
// =====================================================================
var _cacheLinhas = {};
function aba(nome) {
  var p = SpreadsheetApp.getActiveSpreadsheet();
  var a = p.getSheetByName(nome);
  if (!a) {
    a = p.insertSheet(nome);
    a.getRange(1, 1, 1, ABAS[nome].length).setValues([ABAS[nome]]);
    a.setFrozenRows(1);
  }
  return a;
}
function cabecalho(nome) {
  var a = aba(nome);
  var cab = a.getRange(1, 1, 1, Math.max(a.getLastColumn(), 1)).getValues()[0].map(String);
  var falta = ABAS[nome].filter(function (c) { return cab.indexOf(c) < 0; });
  if (falta.length) { a.getRange(1, cab.length + 1, 1, falta.length).setValues([falta]); cab = cab.concat(falta); }
  return cab;
}
function linhas(nome) {
  if (_cacheLinhas[nome]) return _cacheLinhas[nome];
  var a = aba(nome), cab = cabecalho(nome), ult = a.getLastRow();
  var out = [];
  if (ult >= 2) {
    var v = a.getRange(2, 1, ult - 1, cab.length).getValues();
    for (var i = 0; i < v.length; i++) {
      var o = { _linha: i + 2 };
      for (var j = 0; j < cab.length; j++) o[cab[j]] = v[i][j] instanceof Date ? v[i][j].toISOString() : v[i][j];
      out.push(o);
    }
  }
  _cacheLinhas[nome] = out;
  return out;
}
function coluna(nome, col) { return linhas(nome).map(function (l) { return String(l[col]); }); }
function inserir(nome, objs) {
  if (!objs.length) return;
  var a = aba(nome), cab = cabecalho(nome), ini = Math.max(a.getLastRow(), 1) + 1;
  var vals = objs.map(function (o) { return cab.map(function (c) { return celula(o[c]); }); });
  a.getRange(ini, 1, vals.length, cab.length).setValues(vals);
  delete _cacheLinhas[nome];
}
function atualizarCampos(nome, linha, mud) {
  var a = aba(nome), cab = cabecalho(nome);
  Object.keys(mud).forEach(function (k) {
    var c = cab.indexOf(k);
    if (c >= 0) a.getRange(linha, c + 1, 1, 1).setValues([[celula(mud[k])]]);
  });
  delete _cacheLinhas[nome];
}
// marca como "substituida" as linhas "atual" DESTE aluno e DESTA atividade (nunca de outro aluno)
function marcarSubstituidas(nome, alunoId, atv) {
  linhas(nome).filter(function (l) { return l.aluno_id === alunoId && l.atividade_id === atv && l.situacao === 'atual'; })
    .forEach(function (l) { atualizarCampos(nome, l._linha, { situacao: 'substituida' }); });
}
// aluno ativo com o mesmo nome (sem diferença de maiúsculas, acentos e espaços); se houver mais de um, o de acesso mais recente
function acharAlunoPorNome(nome) {
  var k = chave(nome);
  var achados = linhas('ALUNOS').filter(function (a) { return a.situacao === 'ativo' && chave(a.nome) === k; });
  function quando(v) {
    if (v instanceof Date) return Utilities.formatDate(v, TZ, 'yyyyMMddHHmmss');
    var m = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2}):(\d{2})/.exec(String(v || ''));
    return m ? m[3] + m[2] + m[1] + m[4] + m[5] + m[6] : '';
  }
  achados.sort(function (a, b) { return quando(b.ultimo_acesso).localeCompare(quando(a.ultimo_acesso)); });
  return achados[0] || null;
}
function acharAluno(id) { return linhas('ALUNOS').filter(function (a) { return a.aluno_id === id; })[0] || null; }
function acharProgresso(alunoId, atv) { return linhas('PROGRESSO').filter(function (p) { return p.aluno_id === alunoId && p.atividade_id === atv; })[0] || null; }
function garantirProgresso(alunoId, atv) {
  var p = acharProgresso(alunoId, atv);
  if (p) return p;
  inserir('PROGRESSO', [{ registro_id: novoId('PR'), aluno_id: alunoId, aula: ATIVIDADES[atv].aula, atividade_id: atv, situacao: 'nao_iniciada', versao: 0,
    nota_primeira: '', nota_melhor: '', total: ATIVIDADES[atv].total, atualizado_em: agoraTxt(), rascunho: '', rascunho_em: '' }]);
  return acharProgresso(alunoId, atv);
}
// texto que começa com = + - @ vira texto literal (não fórmula)
function celula(v) {
  if (v === undefined || v === null) return '';
  if (typeof v === 'number' || typeof v === 'boolean') return v;
  v = String(v);
  if (/^[=+\-@]/.test(v)) return "'" + v;
  return v;
}

// =====================================================================
// Utilidades
// =====================================================================
function log(tipo, alunoId, acao, detalhe, req) {
  inserir('LOG', [{ data_hora: agoraTxt(), tipo: tipo, aluno_id: alunoId || '', acao: acao, detalhe: detalhe || '', req_id: req || '' }]);
}
function hash(s) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s), Utilities.Charset.UTF_8));
}
function aleatorio(n, alfabeto) {
  var hex = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''), out = '';
  for (var i = 0; out.length < n; i += 2) out += alfabeto.charAt(parseInt(hex.substr(i, 2), 16) % alfabeto.length);
  return out;
}
function novoId(pref) { return pref + '-' + Utilities.getUuid().replace(/-/g, '').slice(0, 12).toUpperCase(); }
function idReq(r) { r = String(r || ''); return /^[a-z0-9-]{12,64}$/i.test(r) ? r : ''; }
function agoraTxt() { return Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm:ss'); }
function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
function parseJ(s) { try { return s ? JSON.parse(String(s)) : null; } catch (e) { return null; } }
function chave(s) { return String(s || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' '); }
function limpar(s, max) {
  s = String(s === undefined || s === null ? '' : s).replace(/[\x00-\x09\x0B-\x1F\x7F]/g, ' ').replace(/[ \t]+/g, ' ').trim().slice(0, max || 60);
  while (/^[\s=+\-@'"]/.test(s)) s = s.slice(1);
  return s;
}
// limpa um objeto de rascunho (só tipos simples, profundidade limitada)
function limparObj(o, prof) {
  if (prof > 4) return null;
  if (typeof o === 'number') return isFinite(o) ? o : 0;
  if (typeof o === 'boolean') return o;
  if (typeof o === 'string') return o.slice(0, 600);
  if (Array.isArray(o)) return o.slice(0, 40).map(function (x) { return limparObj(x, prof + 1); });
  if (o && typeof o === 'object') { var r = {}; Object.keys(o).slice(0, 60).forEach(function (k) { if (/^[a-zA-Z0-9_]{1,24}$/.test(k)) r[k] = limparObj(o[k], prof + 1); }); return r; }
  return null;
}
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// Rode uma vez no editor para autorizar o acesso à planilha (o log mostra o nome dela)
function autorizar() { Logger.log(SpreadsheetApp.getActiveSpreadsheet().getName()); }
