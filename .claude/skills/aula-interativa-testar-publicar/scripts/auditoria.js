// Cole no javascript_tool (navegador embutido ou Playwright), com o site aberto em 1366x768
// e o login já feito (mock local). Em cada slide, revela tudo e descobre a que tamanho de letra
// o caber() precisa descer (começa em 24px, mínimo 14px). Testado no curso Educação Financeira
// (149 slides): todos couberam, 7 deles entre 19 e 23px.
// Resultado: "ruins" (abaixo de 18px ou não cabe: enxugue o texto) e "apertados" (18–23px: aceitável).
(function () {
  var ruins = [], apertados = [], sl = [].slice.call(document.querySelectorAll('#deck section.slide'));
  sl.forEach(function (s, i) {
    var st = s.querySelector('.stage'), f = s.querySelector('.fit'); if (!st || !f) return;
    var antes = s.className; s.classList.add('on');
    var rv = s.querySelectorAll('.rev,[data-g],.palpite'); rv.forEach(function (x) { x.classList.add('vis') });
    var fs = 24; st.style.fontSize = fs + 'px';
    while (f.scrollHeight > st.clientHeight - 76 && fs > 14) { fs--; st.style.fontSize = fs + 'px' }
    var cabe = f.scrollHeight <= st.clientHeight - 76, largo = f.scrollWidth > st.clientWidth + 2;
    rv.forEach(function (x) { x.classList.remove('vis') });
    s.className = antes; st.style.fontSize = ''; delete st.dataset.ok;
    var t = ((s.querySelector('h1,h2,.big-q') || {}).textContent || '').slice(0, 55);
    var linha = (i + 1) + ' · ' + t + ' → ' + (cabe ? fs + 'px' : 'NÃO CABE') + (largo ? ' · vaza para o lado' : '');
    if (!cabe || largo || fs < 18) ruins.push(linha); else if (fs < 24) apertados.push(linha);
  });
  return { total: sl.length, ruins: ruins, apertados: apertados };
})();
