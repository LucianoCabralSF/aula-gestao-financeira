# Modelos de slide do DECK (com exemplo real de cada um)

Cada item do `DECK` precisa de `b` (o grupo na barra de navegação, por exemplo `'Início'`, `'Enc. 1'`, `'E1·3'`) e de `t` (o modelo).
- Campos comuns: `k` (rótulo pequeno acima do título), `h` (título), `nota` (tarjeta amarela no fim, aparece no clique) e `conc:[chaves do GLOS]` (botões "Aprofundar").
- Use HTML simples dentro das strings: `<b>`, `<u>`, `<br>`.

| Modelo | Para quê | Campos |
|---|---|---|
| `capa` | primeira tela do curso | nenhum. O texto está dentro de `MODELO.capa`: edite lá. |
| `agenda` | abertura de cada noite | `k`, `h`, `itens:[[hora, título, subtítulo]]` |
| `bloco` | abertura de cada bloco de 1h | `n:'Bloco 1'`, `hora:'18h00 – 19h00'`, `h`, `p` (frase-gancho) |
| `cards` | 2–4 cartões que aparecem um a um | `cols`, `c:[[título, texto, cor]]`. Cores: `''`, `'ok'`, `'gold'`, `'bad'`. Opcional: `p` |
| `duas` | conceito formal + exemplos, lado a lado | `a:{h, cls, conceito, itens:[…]}`, `b2:{…}` |
| `lista` | passos numerados revelados um a um | `itens:[…]` |
| `tab` | tabela com linhas reveladas | `cab:[…]`, `linhas:[[…]]` |
| `barras` | barras com valor em R$ | `max`, `itens:[[nome, valor, cor]]` (cores: `gold`, `bad`, `live`) |
| `frase` | frase de fechamento de bloco | `h` (aceita `<u>`), `p` |
| `atv` | cartão da atividade de celular com QR e cronômetro | `id:'e1b1'`, `h`, `p`, `passos:[…]`, `min` |
| `din` | dinâmica em grupo com cronômetro | `k` (nome), `h`, `p`, `passos:[…]`, `grupo:'2 trios'`, `min` |
| `pausa` | intervalo com cronômetro grande | `min` |
| `flash` | flashcards no telão (Próximo vira a carta) | `k`, `h`, `c:[[pergunta, resposta]]` |
| `html` | livre: simulações, vídeos, telas especiais | `k`, `h`, `html:'…'` |
| `doc` | documento fictício com leitura guiada | `img` (SVG 1080x660), `alt`, `q` (pergunta), `passos:[{g, r:[x,y,w,h]%, p (explicação), z:[cx,cy,escala], tampa:[x,y,w,h], cls}]`, `tab` (a versão em texto; `{g, v}` esconde o valor até o passo) |
| `dv` | visual de decisão: estimativa antes, revelação depois | `img0`, `alt0`, `img1`, `alt1`, `q0`, `q1`, `pausa`, `fecho` |
| `desafio` | desafio de decisão com QR | `id:'e1d'`. O conteúdo vem do objeto `DES[id]`. |
| `fim` | última tela | `h`, `p` (o endereço do Instituto está dentro de `MODELO.fim`) |

## Exemplos reais
```js
{b:'E1·1',t:'bloco',n:'Bloco 1',hora:'18h00 – 19h00',h:'Minha relação com o dinheiro',p:'Dinheiro some, ou você gasta?'},
{b:'E1·1',t:'atv',id:'e1b1',h:'Como é a sua relação com o dinheiro?',p:'Responda no celular, com sinceridade. As respostas individuais não aparecem no telão.',passos:['Marque de onde vem o seu dinheiro.','Responda as 8 frases: nunca, às vezes ou sempre.','Escolha os 2 hábitos que você quer mudar.'],min:10},
{b:'Enc. 1',t:'din',k:'Quebra-gelo',h:'Se eu ganhasse R$ 100 agora…',p:'Cada um responde em uma frase…',passos:['Diga seu nome e o que faria com R$ 100.','Seja sincero: não existe resposta errada.','No fim, vemos qual coluna ganhou, e por quê.'],grupo:'Turma toda',min:10},
{b:'E1·1',t:'barras',k:'Para onde vai',h:'O mês do Lucas, 16 anos: R$ 150 de mesada',max:50,itens:[['Lanche da escola',45],['Açaí com os amigos',24,'gold'],['Diamantes no jogo',30,'bad'],['Guardou',0,'live']]},
{b:'E1·1',t:'frase',h:'Você não precisa ganhar mais para começar. Precisa <u>saber para onde vai</u> o que já ganha.',p:'Fechamento do bloco 1'},
{b:'E1·4',t:'lista',k:'Dinheiro em casa',h:'Como falar de dinheiro com a família',itens:['<b>Escolha a hora:</b> um momento calmo…','<b>Mostre que você se organizou:</b> leve o seu orçamento.']},
```

## Simulação no telão (modelo `html`)
- Inputs com `id` próprio (prefixo `z`, por exemplo `zCtV`) e um resultado em `<div class="palpite">` (a turma prevê antes).
- A função de cálculo fica no bloco "SIMULAÇÕES DOS SLIDES" do script e é ligada a `input`/`change`.
- Exemplos prontos na referência:
  - `zJogo`: gasto em jogos por ano;
  - `zDias`: dias de trabalho que um desejo custa;
  - `zR5`: 50-30-20;
  - `zJ`: juros simples × compostos;
  - `zCt`: cartão atrasado, com o teto legal de 2×;
  - `zIn`: inflação e juro real;
  - `zDado`: jogo de dado;
  - `zR`: quanto rende guardar;
  - `zPc`: preço de venda;
  - `zSal`: salário bruto → líquido.
- **Regra:** a mensagem do resultado nunca pode contradizer a tabela ou o número na tela. Teste os casos extremos: zero, teto atingido, valor vazio.

## Atividade de celular (seção `.atv`)
- Fica em `<section class="atv" id="e1b2"><div class="atv-in">…</div></section>`, fora do DECK, no bloco `#atvWrap`.
- O JS da atividade fica numa seção "ATIVIDADE E1·2" do script e grava com `enviar({etapa, valor, atv, respostas, …})`.
- A atividade precisa de um slide `t:'atv'` com o mesmo `id` e de registro no backend (`ATIVIDADES`, `ETAPAS`/`TEXTOS`).
