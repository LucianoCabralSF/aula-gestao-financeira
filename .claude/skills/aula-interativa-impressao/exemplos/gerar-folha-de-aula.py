import re, os
D = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(D, 'compra.html'), encoding='utf-8').read()
head = s[:s.index('</style></head><body>')]
head = head.replace('<title>Planejando uma compra grande</title>', '<title>Pesquisa: os juros de verdade</title>')
extra = '''
td.q1{font-weight:600;color:#4A609D;width:62mm;line-height:1.25}
td.q1 small{display:block;font-weight:400;color:#888;font-size:7.5pt;font-style:italic}
.pesq td{height:15mm}
.pesq th:last-child,.pesq td:last-child{width:22mm;text-align:left}
.cart td{height:11mm}
.cart th,.cart td{text-align:center}.cart th:first-child,.cart td:first-child{text-align:left;width:20mm}
.cart th:last-child,.cart td:last-child{width:auto;text-align:center}
.linha{display:flex;align-items:flex-end;gap:2mm;margin-top:2.6mm;font-size:9.5pt;font-weight:600;color:#4A609D;white-space:nowrap}
.linha i{display:inline-block;border-bottom:1.2px solid #4A609D;height:5mm;width:22mm}
.linha i.l{width:30mm}
.linha span.t{font-weight:500;color:#555}
.aviso{background:#fffdf0;border:1px solid #e9e1a4;border-left:4px solid #D4C236;padding:2.2mm 3.5mm;margin-top:3mm;font-size:8.6pt;color:#444}
.aviso b{color:#4A609D}
.ref3{display:grid;grid-template-columns:1fr;gap:3mm;margin-top:3mm}
.ref3 .card{border-top-color:#D4C236}
'''
body = '''</style><style>''' + extra + '''</style></head><body>
<section class="pg">
 <div class="top"><img src="LOGO"><div class="tag">Educação Financeira para Jovens<small>Encontro 2 · Atividade em dupla</small></div></div>
 <h1>Pesquisa: os juros de verdade</h1>
 <div class="id"><div class="n">Nomes:</div><div>Turma:</div><div>Data:</div></div>
 <div class="intro">Até agora usamos números de exemplo. Agora é com vocês: pesquisem no celular os <b>números reais de hoje</b> e descubram quanto custa atrasar o cartão e quanto a <b>inflação</b> tira do dinheiro guardado.</div>
 <div class="traco"></div>
 <h2>Parte 1 · A pesquisa</h2>
 <p class="sub">Anote o número, o site onde achou e a data. Prefira sites oficiais (Banco Central, IBGE) ou grandes jornais.</p>
 <table class="pesq">
  <tr><th>O que pesquisar</th><th>Número que achamos</th><th>Site (fonte)</th><th>Data</th></tr>
  <tr><td class="q1">Juros do rotativo do cartão<small>Pesquise: juros rotativo cartão de crédito Banco Central</small></td><td><span class="rs">______ % ao mês</span></td><td></td><td></td></tr>
  <tr><td class="q1">Inflação dos últimos 12 meses (IPCA)<small>Pesquise: IPCA acumulado 12 meses IBGE</small></td><td><span class="rs">______ % no ano</span></td><td></td><td></td></tr>
  <tr><td class="q1">Rendimento da poupança<small>Pesquise: rendimento da poupança ao mês</small></td><td><span class="rs">______ % ao mês</span></td><td></td><td></td></tr>
 </table>
 <div class="traco"></div>
 <h2>Parte 2 · Atrasei o cartão por 2 meses</h2>
 <p class="sub">Uma fatura de <b>R$ 500</b> ficou sem pagar. Use a taxa do rotativo que vocês acharam. Dica: 14% vira 0,14 na conta.</p>
 <table class="cart">
  <tr><th>Mês</th><th>Dívida no começo do mês</th><th>Juro do mês (dívida × taxa)</th><th>Dívida no fim do mês</th></tr>
  <tr><td class="op">Mês 1</td><td><b>R$ 500,00</b></td><td><span class="rs">R$</span></td><td><span class="rs">R$</span></td></tr>
  <tr><td class="op">Mês 2</td><td><span class="rs">R$</span></td><td><span class="rs">R$</span></td><td><span class="rs">R$</span></td></tr>
 </table>
 <div class="linha"><span class="t">Se fossem juros simples: 500 + 2 × (500 × taxa) =</span>R$<i class="l"></i></div>
 <div class="linha"><span class="t">Diferença (o juro sobre juro):</span>R$<i class="l"></i></div>
 <div class="linha"><span class="t">Em 2 meses, a dívida cresceu:</span><i></i>%</div>
 <div class="aviso"><b>Na vida real é pior:</b> no atraso ainda entram multa de 2%, juros de mora de 1% ao mês e IOF. O que limita o estrago é a lei: os juros e encargos do rotativo não podem passar do valor da dívida, então ela pode chegar ao <b>dobro</b>.</div>
 <div class="rodape"><span>Instituto Lótus · Educação Financeira para Jovens</span><span>1 / 2</span></div>
</section>
<section class="pg">
 <div class="top"><img src="LOGO"><div class="tag">Educação Financeira para Jovens<small>Encontro 2 · Atividade em dupla</small></div></div>
 <div class="traco" style="margin-top:6mm"></div>
 <h2>Parte 3 · A inflação e o dinheiro guardado</h2>
 <p class="sub">Você guardou <b>R$ 1.000</b> por 1 ano. Use a inflação e o rendimento da poupança que vocês acharam.</p>
 <div class="card"><div class="q"><span class="num">A</span>Na gaveta, parado</div><div class="dica">Os R$ 1.000 continuam R$ 1.000, mas os preços subiram. Quanto eles compram, em preços de hoje? Ex.: inflação de 4,5% → divida por 1,045.</div>
  <div class="linha"><span class="t">1.000 ÷ (1 + inflação) = 1.000 ÷</span><i></i>=&nbsp;R$<i class="l"></i></div></div>
 <div class="card" style="margin-top:3mm"><div class="q"><span class="num">B</span>Na poupança</div><div class="dica">Conta aproximada: rendimento do ano ≈ rendimento do mês × 12.</div>
  <div class="linha"><span class="t">Rendimento no ano: ______ % × 12 =</span><i></i>%</div>
  <div class="linha"><span class="t">Dinheiro depois de 1 ano: 1.000 + rendimento =</span>R$<i class="l"></i></div>
  <div class="linha"><span class="t">Juro real ≈ rendimento no ano − inflação =</span><i></i>%</div>
  <div class="custo" style="margin-top:3mm">A poupança: <span><span class="cx"></span>ganhou da inflação</span><span><span class="cx"></span>empatou</span><span><span class="cx"></span>perdeu da inflação</span></div></div>
 <div class="aviso"><b>Juro real</b> é o quanto o dinheiro cresceu <b>acima da inflação</b>. Se ele for negativo, o dinheiro rendeu, mas compra menos do que antes.</div>
 <div class="traco"></div>
 <h2>Parte 4 · Para pensar</h2>
 <div class="ref3">
  <div class="card"><div class="q">Por que a dívida do cartão cresce cada vez mais rápido a cada mês?</div><div class="lns"><div class="ln"></div><div class="ln"></div></div></div>
  <div class="card"><div class="q">O que a inflação faz com quem deixa o dinheiro parado? Como se proteger?</div><div class="lns"><div class="ln"></div><div class="ln"></div></div></div>
  <div class="card"><div class="q">Depois do vídeo: por que o Tio Patinhas diz que não dá para só imprimir mais dinheiro? O que você faria com R$ 1.000 para não perder para a inflação?</div><div class="lns"><div class="ln"></div><div class="ln"></div></div></div>
 </div>
 <div class="rodape"><span>Juntos, construímos histórias e transformações reais.</span><span>2 / 2</span></div>
</section>
</body></html>'''
out = head + body
c2 = open(os.path.join(D, 'compra2.html'), encoding='utf-8').read()
logo = re.search(r'<img src="([^"]+)"', c2).group(1)
open(os.path.join(D, 'juros.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'juros2.html'), 'w', encoding='utf-8').write(out.replace('src="LOGO"', 'src="' + logo + '"'))
print('ok', logo[:70])
