# Cria zz-teste-local.html: cópia do index.html com um fetch falso, que não toca na planilha.
# Uso: py criar_mock.py "C:/caminho/do/curso"      (apaga com: py criar_mock.py "C:/caminho" --apagar)
import os, sys
pasta = sys.argv[1]
alvo = os.path.join(pasta, 'zz-teste-local.html')
if '--apagar' in sys.argv:
    if os.path.exists(alvo): os.remove(alvo)
    print('mock apagado'); sys.exit()
s = open(os.path.join(pasta, 'index.html'), encoding='utf-8').read()
mock = ("<script>/* MOCK LOCAL: não grava nada */window.fetch=function(u,o){var r={ok:true,liberadas:[],completo:true,prof:true,"
        "n:5,poucos:false,linha:2};return Promise.resolve({ok:true,status:200,json:function(){return Promise.resolve(r)},"
        "text:function(){return Promise.resolve(JSON.stringify(r))}})};</script>")
assert s.count('<head>') == 1, 'esperava um único <head>'
open(alvo, 'w', encoding='utf-8').write(s.replace('<head>', '<head>' + mock, 1))
print('ok:', alvo, '(lembre de apagar antes do commit)')
