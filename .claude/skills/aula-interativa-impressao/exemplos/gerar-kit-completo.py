# -*- coding: utf-8 -*-
import json, os, subprocess, html
K = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(K, 'html'); os.makedirs(OUT, exist_ok=True)
LOGO = 'file:///C:/Users/LENOVO/Desktop/aula-educacao-financeira/logo-lotus.png'
ALUNOS = ['Aluno 1', 'Aluno 2', 'Aluno 3']  # troque pela lista real da turma (fica só no seu computador)

CSS = """
@import url('https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Montserrat:wght@400;500;600;700&display=swap');
@page{size:A4;margin:12mm}
@page land{size:A4 landscape;margin:10mm}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:Montserrat,Arial,sans-serif;color:#333;font-size:10.5pt;line-height:1.35}
.pg{page-break-after:always;position:relative}
.pg:last-child{page-break-after:auto}
.land{page:land}
.top{display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #4A609D;padding-bottom:5px;margin-bottom:9px}
.top img{height:26px}
.top .tag{font-size:8pt;color:#4A609D;font-weight:600;text-align:right;line-height:1.2}
h1{font-family:Oswald,Arial;font-weight:600;text-transform:uppercase;color:#4A609D;font-size:20pt;margin:2px 0 2px;letter-spacing:.3px}
h1:before{content:'';display:block;width:42px;height:4px;background:#D4C236;margin-bottom:5px}
h2{font-family:Oswald,Arial;font-weight:600;text-transform:uppercase;color:#4A609D;font-size:12.5pt;margin:11px 0 5px}
.sub{margin:0 0 8px;color:#555}
.campo{display:flex;gap:12px;margin:6px 0}
.campo span{flex:1;border-bottom:1px solid #999;padding-top:12px;font-size:8.5pt;color:#777}
.campo span b{color:#333}
table{width:100%;border-collapse:collapse}
th{background:#4A609D;color:#fff;font-weight:600;font-size:8.5pt;padding:4px 4px;text-align:left}
td{border:1px solid #B9C2DA;padding:3px 4px;height:21px;vertical-align:middle}
.alt tr:nth-child(even) td{background:#F3F5FA}
.box{border:1.5px solid #B9C2DA;border-left:5px solid #D4C236;border-radius:4px;padding:7px 9px;margin:6px 0}
.box.az{border-left-color:#4A609D}
.lin{border-bottom:1px solid #aaa;height:24px}
.lbl{font-weight:700;color:#4A609D;font-size:9.5pt}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
.ck{display:inline-block;width:13px;height:13px;border:1.5px solid #4A609D;border-radius:2px;vertical-align:-2px;margin-right:5px}
.dica{font-size:8.5pt;color:#666;font-style:italic}
.rod{font-size:7.5pt;color:#888;text-align:center;margin-top:8px}
.big{font-family:Oswald,Arial;font-size:15pt;color:#4A609D;font-weight:600}
.valor{display:inline-block;min-width:90px;border-bottom:1px solid #888;text-align:right;padding:0 4px}
.cut{border-top:1.5px dashed #999;margin:6mm 0;position:relative}
.cut:after{content:'✂ recorte aqui';position:absolute;top:-8px;left:8px;background:#fff;font-size:7.5pt;color:#999;padding:0 4px}
"""

def topo(tag):
    return f'<div class="top"><img src="{LOGO}"><div class="tag">EDUCAÇÃO FINANCEIRA PARA JOVENS · CF27-EDF4<br>{tag}</div></div>'

def campos(*nomes):
    return '<div class="campo">' + ''.join(f'<span><b>{n}:</b></span>' for n in nomes) + '</div>'

def linhas(n):
    return ''.join('<div class="lin"></div>' for _ in range(n))

def doc(nome, titulo, corpo):
    p = os.path.join(OUT, nome + '.html')
    open(p, 'w', encoding='utf-8').write(f'<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>{titulo}</title><style>{CSS}</style></head><body>{corpo}</body></html>')
    return p

DOCS = []
def add(nome, titulo, quando, copias, corpo):
    DOCS.append((nome, titulo, quando, copias, doc(nome, titulo, corpo)))

# ---------- 01 Presença e controle (paisagem) ----------
ATV = [('Encontro 1 · 07/12', ['Pres.', 'B1 Hábitos', 'B2 Nec./Des.', 'B3 Orçam.', 'B4 Júlia', 'Quiz', 'Reflex.']),
       ('Encontro 2 · 08/12', ['Pres.', 'B5 Parcel.', 'B6 Fatura', 'B7 Golpe', 'B8 Aposta', 'Quiz', 'Reflex.']),
       ('Encontro 3 · 09/12', ['Pres.', 'B9 Metas', 'B10 Renda', 'B11 Contrach.', 'Quiz', 'Entrega', 'Reflex.'])]
cab1 = '<tr><th rowspan="2" style="width:22px">Nº</th><th rowspan="2" style="width:170px">Aluno</th>' + ''.join(f'<th colspan="7" style="text-align:center;border-left:2px solid #fff">{e}</th>' for e, _ in ATV) + '<th rowspan="2" style="width:50px">Nota final</th></tr>'
cab2 = '<tr>' + ''.join(''.join(f'<th style="font-size:6.8pt;text-align:center;padding:3px 1px;{"border-left:2px solid #fff;" if i==0 else ""}">{c}</th>' for i, c in enumerate(cs)) for _, cs in ATV) + '</tr>'
nomes = ALUNOS + [''] * 15
rows = ''.join(f'<tr><td style="text-align:center">{i+1}</td><td>{html.escape(n)}</td>' + ''.join(f'<td style="{"border-left:2px solid #4A609D;" if j%7==0 else ""}"></td>' for j in range(21)) + '<td></td></tr>' for i, n in enumerate(nomes))
add('01-presenca-e-controle', 'Lista de presença e controle das atividades', 'As 3 noites', '1 (professor)',
    f'<div class="pg land">{topo("CONTROLE DO PROFESSOR")}<h1>Presença e controle das atividades</h1><p class="sub">Marque <b>P</b> (presente) ou <b>F</b> (falta) e um <b>✓</b> em cada atividade concluída no celular. A turma tem 6 alunos: os 5 primeiros nomes já entraram no site; complete o 6º.</p><table class="alt" style="font-size:8.5pt">{cab1}{cab2}{rows}</table><p class="rod">Conferência rápida: a aba <b>Registro</b> da planilha mostra as mesmas atividades, gravadas pelo site.</p></div>')

# ---------- 02 Placar e anotações do professor ----------
def placar(titulo, sub, cols, n=6):
    head = ''.join(f'<th>{c}</th>' for c in cols)
    body = ''.join('<tr>' + ''.join('<td></td>' for _ in cols) + '</tr>' for _ in range(n))
    return f'<h2>{titulo}</h2><p class="dica" style="margin:0 0 4px">{sub}</p><table>{"<tr>"+head+"</tr>"}{body}</table>'
add('02-placar-das-dinamicas', 'Placar e anotações das dinâmicas', 'As 3 noites', '1 (professor)',
    f'<div class="pg">{topo("CONTROLE DO PROFESSOR")}<h1>Placar das dinâmicas</h1>'
    f'<h2>Quebra-gelo · “Se eu ganhasse R$ 100 agora…” (Enc. 1)</h2><div class="g3">' + ''.join(f'<div class="box az" style="height:58px"><span class="lbl">{c}</span><br><span class="dica">marque um risquinho por aluno</span></div>' for c in ['Gastar', 'Guardar', 'Ajudar alguém']) + '</div>'
    + placar('Desmonte o anúncio (Enc. 1)', 'Gatilhos encontrados e qualidade do anúncio reescrito.', ['Trio', 'Anúncio escolhido', 'Gatilhos achados (de 6)', 'Reescrita honesta (0–3)', 'Pontos'], 2)
    + placar('A loja da sala (Enc. 2)', 'Cada dupla defende uma oferta e prova com contas.', ['Dupla', 'Oferta defendida', 'Total calculado (R$)', 'Conta certa?', 'Pontos'], 3)
    + placar('Conselheiro financeiro (Enc. 2)', 'Conselho em 3 passos, com números. A turma vota no melhor.', ['Dupla', 'Caso', 'Usou números?', 'Votos', 'Pontos'], 3)
    + placar('A conversa difícil (Enc. 1)', 'A turma vota no melhor argumento.', ['Dupla', 'Cena', 'Votos', 'Melhor argumento'], 3)
    + placar('Detetives do golpe (Enc. 2)', 'Cada trio cria uma mensagem; o outro trio caça os sinais. Depois trocam.', ['Trio', 'Sinais achados na mensagem do outro', 'Sinais que o outro achou na nossa', 'Pontos'], 2)
    + placar('Feira de ideias (Enc. 3)', 'Apresentação de 1 minuto: a ideia é possível? As contas fecham, mesmo vendendo só a metade?', ['Dupla', 'Mini-negócio', 'Possível? (0–3)', 'Contas (0–3)', 'Apresentação (0–3)', 'Total'], 3)
    + '</div>')

# ---------- 03 Meus gastos (tarefa) ----------
def gastos():
    linhas_t = ''.join('<tr><td></td><td></td><td></td><td style="text-align:center;font-size:8pt">N &nbsp; / &nbsp; D</td></tr>' for _ in range(11))
    return (f'<div style="height:125mm">{topo("TAREFA DO ENCONTRO 1 → ENCONTRO 2")}<div style="display:flex;justify-content:space-between;align-items:end"><div class="big">MEUS GASTOS ATÉ AMANHÃ</div><div style="font-size:8.5pt;width:55%">{campos("Nome")}</div></div>'
            f'<p class="dica" style="margin:2px 0 4px">Anote tudo, até o açaí e a recarga. Circule <b>N</b> (necessidade) ou <b>D</b> (desejo).</p>'
            f'<table class="alt" style="font-size:8.5pt"><tr><th style="width:15%">Dia/hora</th><th>O que comprei</th><th style="width:16%">Valor (R$)</th><th style="width:14%">N ou D?</th></tr>{linhas_t}</table>'
            f'<div class="campo"><span><b>Total gasto:</b> R$</span><span><b>Meu maior “ralo” foi:</b></span></div></div>')
add('03-meus-gastos-tarefa', 'Meus gastos até amanhã (tarefa)', 'Fim do Encontro 1', '1 meia-folha por aluno',
    f'<div class="pg">{gastos()}<div class="cut"></div>{gastos()}</div>')

# ---------- 04 Meu orçamento 50-30-20 ----------
def bloco_lista(titulo, pct, cor, n, ex):
    rws = ''.join('<tr><td></td><td style="width:28%"></td></tr>' for _ in range(n))
    return (f'<div class="box" style="border-left-color:{cor}"><div style="display:flex;justify-content:space-between"><span class="lbl">{titulo}</span><span class="big" style="font-size:13pt;color:{cor}">{pct}</span></div>'
            f'<p class="dica" style="margin:0 0 3px">{ex}</p><table style="font-size:9pt"><tr><th>Item</th><th>Valor (R$)</th></tr>{rws}<tr><td style="text-align:right"><b>Total</b></td><td></td></tr></table>'
            f'<p style="margin:4px 0 0;font-size:8.5pt">Meta ({pct} da renda): R$ <span class="valor"></span> &nbsp; Ficou dentro? <span class="ck"></span>sim <span class="ck"></span>não</p></div>')
add('04-meu-orcamento-50-30-20', 'Meu orçamento no 50-30-20', 'Encontro 1 · Bloco 3', '1 por aluno',
    f'<div class="pg">{topo("ENCONTRO 1 · BLOCO 3")}<h1>Meu orçamento do mês</h1>{campos("Nome","Data")}'
    f'<div class="box az"><span class="lbl">1. Quanto eu recebo por mês</span><p class="dica" style="margin:0">Mesada, bico, ajuda de alguém, primeiro salário.</p>'
    f'<table style="font-size:9pt;margin-top:4px"><tr><th>De onde vem</th><th style="width:28%">Valor (R$)</th></tr><tr><td></td><td></td></tr><tr><td></td><td></td></tr><tr><td></td><td></td></tr><tr><td style="text-align:right"><b>Minha renda total</b></td><td></td></tr></table></div>'
    + bloco_lista('2. Guardar primeiro', '20%', '#2E7D4F', 2, 'Separe assim que receber: reserva de emergência e as suas metas.')
    + '<div class="g2">' + bloco_lista('3. Necessidades', '50%', '#4A609D', 6, 'Lanche da escola, passagem, material, ajuda em casa, internet.') + bloco_lista('4. Desejos', '30%', '#B08F00', 6, 'Lazer, jogos, roupa nova, açaí com os amigos.') + '</div>'
    + '<div class="box az"><span class="lbl">5. Conferência</span><p style="margin:4px 0 0">Renda R$ <span class="valor"></span> − Guardar R$ <span class="valor"></span> − Necessidades R$ <span class="valor"></span> − Desejos R$ <span class="valor"></span> = <b>Sobra</b> R$ <span class="valor"></span></p><p class="dica" style="margin:4px 0 0">Ficou negativo? Corte primeiro nos desejos. Ninguém acerta o orçamento de primeira: o importante é começar.</p></div></div>')

# ---------- 05 Desmonte o anúncio ----------
GAT = [('“Só hoje!”', 'Escassez: pressa para você não comparar preço.'), ('“Todo mundo tem”', 'Prova social: medo de ficar de fora.'),
       ('De R$ 199 por R$ 99', 'Âncora: preço alto inventado para o outro parecer barato.'), ('Frete grátis acima de R$ 80', 'Você compra mais para “não pagar” o frete.'),
       ('“Cabe no seu bolso”', 'A parcela pequena esconde o preço total.'), ('O influenciador', 'Alguém que você admira, pago para indicar.')]
gt = ''.join(f'<tr><td style="width:24px;text-align:center"><span class="ck" style="margin:0"></span></td><td><b>{a}</b><br><span class="dica" style="font-style:normal">{b}</span></td><td style="width:42%"></td></tr>' for a, b in GAT)
add('05-desmonte-o-anuncio', 'Desmonte o anúncio (trio)', 'Encontro 1 · Bloco 2', '2 (uma por trio)',
    f'<div class="pg">{topo("ENCONTRO 1 · BLOCO 2 · DINÂMICA EM TRIO")}<h1>Desmonte o anúncio</h1>{campos("Trio","Integrantes")}'
    f'<div class="box az"><span class="lbl">O anúncio que escolhemos</span>{campos("Produto/serviço","Onde vimos (app, perfil)")}</div>'
    f'<h2>1. Caça aos gatilhos</h2><table><tr><th></th><th>Gatilho</th><th>Onde aparece no anúncio (copie a frase ou descreva)</th></tr>{gt}</table>'
    f'<h2>2. Se for parcelado: qual é o preço de verdade?</h2><div class="box">Número de parcelas <span class="valor"></span> × valor da parcela R$ <span class="valor"></span> = <b>total</b> R$ <span class="valor"></span><br><br>Preço à vista R$ <span class="valor"></span> → <b>pagamos a mais</b> R$ <span class="valor"></span></div>'
    f'<h2>3. Reescreva o anúncio de um jeito honesto</h2><div class="box az">{linhas(4)}</div><p class="dica">Vocês têm 1 minuto para apresentar para a turma: o anúncio, os gatilhos e a versão honesta.</p></div>')

# ---------- 06 Cartões de cena ----------
CENAS = [('Cena A · O celular novo', 'JOVEM', 'Você quer um celular novo de R$ 1.200 (ou 12x de R$ 135). O seu ainda funciona, mas está lento. Use o seu orçamento para convencer.'),
         ('Cena A · O celular novo', 'RESPONSÁVEL', 'A família tem outras contas este mês. Você pode dizer não, mas precisa explicar o porquê. Pergunte: dá para juntar? Quanto por mês?'),
         ('Cena B · A mesada', 'JOVEM', 'Você quer combinar uma mesada fixa. Mostre quanto precisa para necessidades, quanto quer guardar e o que vai fazer em troca.'),
         ('Cena B · A mesada', 'RESPONSÁVEL', 'O dinheiro em casa é contado. Você pode negociar o valor ou propor outra forma, mas precisa explicar o porquê.')]
def cartao(c):
    t, papel, txt = c
    cor = '#4A609D' if papel == 'JOVEM' else '#B08F00'
    return f'<div style="border:2px dashed #999;border-radius:6px;padding:10px 12px;height:62mm"><div style="font-size:8pt;color:#777">{t} · A CONVERSA DIFÍCIL</div><div class="big" style="color:{cor};font-size:18pt;margin:2px 0 6px">{papel}</div><p style="font-size:11pt;margin:0">{txt}</p></div>'
add('06-cartoes-conversa-dificil', 'Cartões de cena: A conversa difícil', 'Encontro 1 · Bloco 4', '2 folhas (recortar os cartões)',
    f'<div class="pg">{topo("ENCONTRO 1 · BLOCO 4 · DRAMATIZAÇÃO EM DUPLAS")}<h1>A conversa difícil · cartões</h1><p class="sub">Recorte os cartões. Cada dupla sorteia uma cena e cada pessoa fica com um papel.</p><div class="g2">' + ''.join(cartao(c) for c in CENAS) + '</div>'
    f'<div class="box az" style="margin-top:10px"><span class="lbl">Regras</span><p style="margin:3px 0 0">2 minutos de conversa por dupla. O “jovem” usa o orçamento como argumento; o “responsável” pode dizer não, explicando por quê. Três duplas apresentam e a turma vota no melhor argumento.</p></div></div>')

# ---------- 07 Detetives do golpe ----------
add('07-detetives-do-golpe', 'Detetives do golpe (trio)', 'Encontro 2 · Bloco 7', '2 (uma por trio)',
    f'<div class="pg">{topo("ENCONTRO 2 · BLOCO 7 · DINÂMICA EM TRIO")}<h1>Detetives do golpe</h1>{campos("Trio","Integrantes")}'
    '<div class="g3">' + ''.join(f'<div class="box" style="border-left-color:#B4372B"><span class="lbl" style="color:#B4372B">{a}</span><p style="margin:2px 0 0;font-size:9pt">{b}</p></div>' for a, b in [('1. Pressa', '“Agora”, “só hoje”, “urgente”. A pressa desliga o pensamento.'), ('2. Dinheiro antes', 'Pede Pix, taxa, depósito ou inscrição antes de qualquer coisa.'), ('3. Fora do normal', 'Ganho fácil, preço impossível, pessoa “nova” pedindo dinheiro.')]) + '</div>'
    f'<h2>Parte 1 · Vocês são os golpistas (só de mentira!)</h2><p class="dica" style="margin:0">Escrevam uma mensagem de golpe fictícia com os 3 sinais <b>bem escondidos</b>: quanto mais parecida com uma mensagem real, mais difícil para o outro trio. Pode ser WhatsApp, SMS, anúncio ou ligação.</p><div class="box az">{linhas(6)}</div>'
    '<h2>Parte 2 · Vocês são os detetives</h2><p class="dica" style="margin:0">Ouçam a mensagem do outro trio. Em 1 minuto, marquem onde está cada sinal. Depois trocam de papel.</p>'
    '<table><tr><th>Rodada</th><th>Pressa (onde?)</th><th>Dinheiro antes (onde?)</th><th>Fora do normal (onde?)</th><th style="width:12%">Sinais</th></tr>' + '<tr style="height:44px"><td>Mensagem do outro trio</td><td></td><td></td><td></td><td></td></tr><tr style="height:44px"><td>A nossa: o que eles acharam</td><td></td><td></td><td></td><td></td></tr></table>'
    '<div class="box" style="margin-top:8px"><b>Viu os três juntos? Pare</b> e confirme por outro caminho: ligação, app oficial ou pessoalmente.</div></div>')

# ---------- 08 A meta na parede ----------
def meta():
    return (f'<div style="height:125mm;border:3px solid #4A609D;border-radius:8px;padding:9px 14px">{topo("ENCONTRO 3 · BLOCO 9 · A META NA PAREDE")}'
            f'<div class="big" style="font-size:22pt;margin-top:6px">MINHA META É…</div><div class="lin" style="height:40px"></div><div class="lin" style="height:40px"></div>'
            f'<div class="g2" style="margin-top:6px"><div><span class="lbl">Valor</span><div class="lin">R$</div></div><div><span class="lbl">Prazo (até quando)</span><div class="lin"></div></div></div>'
            f'<div class="box" style="margin-top:9px">Valor ÷ meses = guardar <b>R$ <span class="valor"></span> por mês</b> &nbsp; ÷ 4 = <b>R$ <span class="valor"></span> por semana</b></div>'
            f'<span class="lbl">Um gasto que vou cortar para chegar lá</span><div class="lin" style="height:34px"></div><div class="lin" style="height:34px"></div><div style="height:8mm"></div>'
            f'<div class="campo"><span><b>Nome</b></span><span><b>Dupla que me ajudou</b></span></div></div>')
add('08-meta-na-parede', 'A meta na parede', 'Encontro 3 · Bloco 9', '1 meia-folha por aluno',
    f'<div class="pg">{meta()}<div class="cut"></div>{meta()}</div>')

# ---------- 09 Feira de ideias ----------
def quad(t, d, h=55):
    return f'<div class="box az" style="min-height:{h}mm"><span class="lbl">{t}</span><p class="dica" style="margin:0">{d}</p></div>'
add('09-feira-de-ideias', 'Feira de ideias: mini-negócio (dupla)', 'Encontro 3 · Bloco 10', '3 (uma por dupla)',
    f'<div class="pg">{topo("ENCONTRO 3 · BLOCO 10 · DINÂMICA EM DUPLA")}<h1>Feira de ideias</h1>{campos("Dupla","Nome do mini-negócio")}'
    '<div class="g2">' + quad('1. Produto ou serviço', 'O que vamos vender ou fazer? É possível em Nova Olinda do Norte?') + quad('2. Para quem', 'Quem compra? Colegas, vizinhos, comércio, turistas?') + '</div>'
    '<h2>3. As contas</h2><table><tr><th>Item</th><th style="width:30%">Valor (R$)</th></tr>'
    '<tr><td>Custo para fazer 1 unidade (material, embalagem, transporte)</td><td></td></tr><tr><td>Preço de venda de 1 unidade</td><td></td></tr><tr><td><b>Lucro por unidade</b> (preço − custo)</td><td></td></tr><tr><td>Quantas unidades vendemos em 1 mês, se vender bem</td><td></td></tr><tr><td><b>Lucro do mês</b> (lucro por unidade × unidades)</td><td></td></tr><tr><td>Dinheiro para começar (investimento inicial)</td><td></td></tr><tr><td><b>E se vender só a metade?</b> Lucro do mês</td><td></td></tr><tr><td>Em quantos meses o dinheiro para começar volta (vendendo a metade)?</td><td></td></tr></table>'
    '<div class="g2" style="margin-top:8px">' + quad('4. Onde e como vender', 'Feira, escola, WhatsApp, porta a porta, Instagram…', 38) + quad('5. Riscos e cuidados', 'O que pode dar errado? O que a lei permite na nossa idade?', 38) + '</div>'
    f'<h2>6. Apresentação relâmpago (1 minuto)</h2><div class="box">{linhas(4)}</div></div>')

# ---------- 10 Primeiro salário ----------
add('10-primeiro-salario', 'Contracheque e o primeiro salário (dupla)', 'Encontro 3 · Bloco 11', '3 (uma por dupla)',
    f'<div class="pg">{topo("ENCONTRO 3 · BLOCO 11 · DINÂMICA EM DUPLA")}<h1>O primeiro salário de vocês</h1>{campos("Dupla","Integrantes")}'
    '<div style="border:1.5px solid #4A609D;border-radius:4px;overflow:hidden;margin:6px 0"><div style="background:#4A609D;color:#fff;padding:5px 10px;display:flex;justify-content:space-between"><b>COMERCIAL RIO MADEIRA LTDA</b><span>Dez/2026 · FICTÍCIO</span></div>'
    '<div style="padding:4px 10px;font-size:9pt">Funcionário(a): ______________________ · Cargo: Jovem aprendiz · 4 h por dia</div>'
    '<table><tr><th>Descrição</th><th style="text-align:right">Ganhos</th><th style="text-align:right">Descontos</th></tr><tr><td>Salário (bruto)</td><td style="text-align:right">1.000,00</td><td></td></tr><tr><td>INSS (7,5%)</td><td></td><td style="text-align:right">______</td></tr><tr><td>Vale-transporte (6%)</td><td></td><td style="text-align:right">60,00</td></tr><tr><td><b>Salário líquido</b></td><td colspan="2" style="text-align:right">______</td></tr></table>'
    '<div style="padding:4px 10px;font-size:8.5pt">FGTS do mês (2%): R$ 20,00 · depositado pela empresa, não sai do seu salário.</div></div>'
    '<h2>1. Dividam os R$ 865 no 50-30-20</h2><table><tr><th>Parte</th><th>%</th><th>Valor (R$)</th><th>No que vamos usar</th></tr><tr><td><b>Guardar primeiro</b></td><td>20%</td><td></td><td></td></tr><tr><td><b>Necessidades</b></td><td>50%</td><td></td><td></td></tr><tr><td><b>Desejos</b></td><td>30%</td><td></td><td></td></tr><tr><td style="text-align:right"><b>Total</b></td><td>100%</td><td>865,00</td><td></td></tr></table>'
    f'<h2>2. A meta dos 20% guardados</h2><div class="box">Meta: <span class="valor" style="min-width:250px"></span> &nbsp; Valor R$ <span class="valor"></span> &nbsp; Em quantos meses? <span class="valor" style="min-width:50px"></span></div>'
    f'<h2>3. Presente para a família?</h2><div class="box"><span class="ck"></span>Sim, de R$ <span class="valor"></span> &nbsp;&nbsp; <span class="ck"></span>Não. Por quê? {linhas(3)}</div>'
    '<h2>4. Comparando as duplas</h2><table><tr><th>Dupla</th><th>Guardou (R$)</th><th>Meta escolhida</th><th>Presente (R$)</th></tr>' + ''.join('<tr style="height:28px"><td></td><td></td><td></td><td></td></tr>' for _ in range(3)) + '</table>'
    '<p class="dica">No fim, comparem as escolhas com as outras duplas: alguém guardou mais? Por quê?</p></div>')

# ---------- 11 Meu plano em 1 minuto ----------
add('11-meu-plano-em-1-minuto', 'Meu plano em 1 minuto (roteiro de fala)', 'Encontro 3 · Bloco 12', '1 por aluno',
    f'<div class="pg">{topo("ENCONTRO 3 · BLOCO 12 · APRESENTAÇÃO")}<h1>Meu plano em 1 minuto</h1>{campos("Nome","Data")}'
    '<p class="sub">Escreva aqui antes de apresentar. É só um roteiro: fale com as suas palavras.</p>'
    + ''.join(f'<div class="box az"><span class="lbl">{i}. {t}</span><p class="dica" style="margin:0">{d}</p>{linhas(4)}</div>' for i, (t, d) in enumerate([('A minha meta mais importante', 'Nome, valor e prazo.'), ('Quanto vou guardar por mês', 'E de onde vai sair esse dinheiro.'), ('O hábito que vou mudar', 'Aquele que mais pesa no meu bolso hoje.'), ('O meu primeiro passo, amanhã', 'Uma ação pequena e concreta.')], 1))
    + '<h2>Meus 4 compromissos</h2>' + ''.join(f'<p style="margin:4px 0"><span class="ck"></span>{c}</p>' for c in ['Guardar primeiro, assim que receber.', 'Esperar 24 horas antes de comprar um desejo.', 'Comparar com o preço à vista antes de parcelar.', 'Desconfiar da pressa, de lucro garantido e de apostas.'])
    + '<div class="campo" style="margin-top:14px"><span><b>Assinatura</b></span></div></div>')

# ---------- 12 Flashcards ----------
FL = json.load(open(os.path.join(K, 'flash.json'), encoding='utf-8'))['flash']
fpages = []
for fi, f in enumerate(FL):
    cards = f['c']
    for s in range(0, len(cards), 8):
        grupo = cards[s:s+8]
        cel = ''.join(f'<div style="display:grid;grid-template-columns:1fr 1fr;border:1.5px dashed #999;height:31.5mm"><div style="padding:6px 8px;border-right:1px dotted #4A609D;display:flex;flex-direction:column;justify-content:center"><span style="font-size:7pt;color:#4A609D;font-weight:700">ENC. {fi+1} · Nº {s+k+1}</span><div style="font-size:10pt;font-weight:600">{q}</div></div><div style="padding:6px 8px;background:#FAF6D9;display:flex;align-items:center;font-size:9pt"><div>{a}</div></div></div>' for k, (q, a) in enumerate(grupo))
        fpages.append(f'<div class="pg">{topo("FLASHCARDS · " + f["k"].split("·")[-1].strip().upper())}<p class="dica" style="margin:0 0 5px">Recorte na linha tracejada e dobre no pontilhado: pergunta na frente, resposta atrás (amarelo).</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:4mm">{cel}</div></div>')
add('12-flashcards-para-recortar', 'Flashcards dos 3 encontros (recortar)', 'Fim de cada encontro', '1 jogo (ou 1 por dupla)', ''.join(fpages))

# ---------- 13 Cartão de bolso ----------
REG = ['<b>Guarde primeiro</b>, assim que receber.', '<b>Desejo espera 24 horas.</b>', '<b>Compare com o preço à vista</b> antes de parcelar.', '<b>Desconfie da pressa</b> e de lucro garantido.', '<b>Aposta não é renda.</b> A casa sempre ganha.']
cb = f'<div style="border:1.5px dashed #999;border-radius:6px;padding:6px 10px;height:46mm;border-top:5px solid #4A609D"><div style="display:flex;justify-content:space-between;align-items:center"><span style="font-family:Oswald;font-weight:600;color:#4A609D;font-size:11pt">5 REGRAS PARA O MEU DINHEIRO</span><img src="{LOGO}" style="height:15px"></div><ol style="margin:4px 0 0;padding-left:16px;font-size:8.6pt;line-height:1.45">' + ''.join(f'<li>{r}</li>' for r in REG) + '</ol><div style="font-size:7pt;color:#888;margin-top:3px">Educação Financeira para Jovens · Instituto Lótus · dez/2026</div></div>'
add('13-cartao-de-bolso-5-regras', 'Cartão de bolso: 5 regras', 'Fim do Encontro 3', '1 cartão por aluno (10 por folha)',
    f'<div class="pg">{topo("LEVE PARA A VIDA · CARTÃO DE BOLSO")}<div style="display:grid;grid-template-columns:1fr 1fr;gap:4mm">' + cb * 10 + '</div></div>')

# ---------- 14 Gabarito ----------
SEM = [('Seg', 'Pão e café antes da aula', 6, 'Alimentação'), ('Seg', 'Mototáxi até a escola', 5, 'Transporte'), ('Ter', 'Recarga de celular', 20, 'Celular e internet'), ('Ter', 'Xerox do trabalho de Geografia', 3, 'Escola'), ('Qua', 'Diamantes no jogo', 10, 'Jogos e apps'), ('Qua', 'Açaí na praça', 8, 'Alimentação'), ('Qui', 'Caderno novo', 15, 'Escola'), ('Sex', 'Mototáxi para o treino', 5, 'Transporte'), ('Sáb', 'Entrada da festa no clube', 10, 'Lazer'), ('Dom', 'Passe de batalha do jogo', 25, 'Jogos e apps')]
st = ''.join(f'<tr><td>{d}</td><td>{g}</td><td style="text-align:right">{v},00</td><td>{c}</td></tr>' for d, g, v, c in SEM)
add('14-gabarito-do-professor', 'Gabarito do professor', 'As 3 noites', '1 (professor)',
    f'<div class="pg">{topo("SÓ PARA O PROFESSOR")}<h1>Gabarito das contas</h1>'
    f'<h2>E1 · Bloco 4 · A semana da Júlia (16 anos)</h2><table class="alt" style="font-size:9pt"><tr><th>Dia</th><th>Gasto</th><th style="text-align:right">R$</th><th>Categoria certa</th></tr>{st}<tr><td></td><td style="text-align:right"><b>Total da semana</b></td><td style="text-align:right"><b>107,00</b></td><td></td></tr></table>'
    '<div class="box">O maior “ralo” é <b>Jogos e apps: R$ 35</b> (mais que a Escola, R$ 18). Em um mês, só de jogos, são uns <b>R$ 150</b>.</div>'
    '<h2>E2 · Bloco 5 · O celular parcelado</h2><div class="box">12 × R$ 135 = <b>R$ 1.620</b> no crediário. À vista: R$ 1.200. <b>Paga a mais: R$ 420</b> (35% a mais), quase 3 parcelas e meia de graça para a loja.<br>Guardando os mesmos R$ 135 por mês: 1.200 ÷ 135 = 8,9 → <b>9 meses</b> para comprar à vista, 3 meses antes de terminar o crediário.</div>'
    '<h2>E3 · Bloco 11 · Contracheque</h2><div class="box">INSS: 7,5% de R$ 1.000 = <b>R$ 75</b>. Vale-transporte: R$ 60. <b>Líquido = 1.000 − 75 − 60 = R$ 865</b>.<br>FGTS (R$ 20) é pago pela empresa e não sai do salário.</div>'
    '<h2>E3 · Bloco 11 · R$ 865 no 50-30-20</h2><div class="box">Guardar primeiro (20%): <b>R$ 173,00</b> · Necessidades (50%): <b>R$ 432,50</b> · Desejos (30%): <b>R$ 259,50</b></div>'
    '<h2>E3 · Bloco 9 · Metas (exemplos do slide)</h2><div class="box">Fone R$ 240 em 12 meses = <b>R$ 20/mês</b> · Moto R$ 6.000 em 3 anos = <b>R$ 167/mês</b> · Faculdade R$ 20.000 em 10 anos = <b>R$ 167/mês</b> · Reserva para começar: <b>R$ 300</b>.</div></div>'
    + open(os.path.join(K, 'extra_pg2.html'), encoding='utf-8').read().replace('{TOPO}', topo('SÓ PARA O PROFESSOR')))

# ---------- 15 Três realidades ----------
add('15-tres-realidades-davi-lara-lia', 'E se fosse com eles? Casos do Davi, da Lara e da Lia (dupla)', 'Encontro 2 · Bloco 8', '1 folha (recortar: um caso por dupla)',
    '<div class="pg">' + topo('ENCONTRO 2 · BLOCO 8 · CASOS EM DUPLA') + open(os.path.join(K, 'extra_casos.html'), encoding='utf-8').read() + '</div>')

json.dump([(n, t, q, c) for n, t, q, c, _ in DOCS], open(os.path.join(K, 'docs.json'), 'w', encoding='utf-8'), ensure_ascii=False)

# ---------- índice (capa do kit) ----------
idx = ''.join(f'<tr><td>{n[:2]}</td><td><b>{t}</b></td><td>{q}</td><td>{c}</td></tr>' for n, t, q, c, _ in DOCS)
doc('00-indice', 'Kit de impressão', f'<div class="pg">{topo("KIT DE IMPRESSÃO")}<h1>Materiais de apoio para imprimir</h1><p class="sub">Curso Educação Financeira para Jovens · turma CF27-EDF4 · 07, 08 e 09/12/2026. Cada material também está em arquivo separado na pasta, para imprimir só o que precisar.</p><table class="alt"><tr><th>Nº</th><th>Material</th><th>Quando usar</th><th>Quantas cópias</th></tr>{idx}</table><div class="box az" style="margin-top:10px"><span class="lbl">Dicas de impressão</span><p style="margin:3px 0 0">Papel A4, “tamanho real” (sem ajustar à página). Os materiais 03 e 08 vêm 2 por folha: corte no tracejado. A lista de presença (01) sai em folha deitada.</p></div></div>')
print(len(DOCS), 'docs')
