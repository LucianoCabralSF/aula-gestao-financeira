---
name: aula-interativa-site
description: Manual técnico do "motor" das aulas do Luciano em site HTML interativo em formato de slides (um index.html com o array DECK, palco 1280x720, revelação progressiva, modo professor com QR por atividade, atividades no celular, simulações, flashcards, conceitos clicáveis, documentos simulados, música, tela cheia). Use sempre que for construir, ampliar ou corrigir o site de uma aula/curso interativo dele: criar slides, atividades de celular, calculadoras/simulações no telão, mudar layout, consertar slide que transborda ou revela antes da hora, ou adaptar o site de referência para um curso novo.
---

> **Cópia da equipe:** o arquivo `referencia/index-educacao-financeira.html` não foi copiado para este repositório (ele aponta para o backend de outro curso). No GES2, a referência de motor e de visual é o `index.html` deste repositório (Aula 1).


# O site da aula (motor de slides)

## Referência viva
Comece **sempre** copiando o site mais recente, não um modelo antigo:
- Cópia guardada aqui: `referencia/index-educacao-financeira.html` (149 slides, 10/12/2026). A versão em produção está em `Desktop\aula-educacao-financeira\index.html` (repo `LucianoCabralSF/aula-educacao-financeira`).
- O repo `modelo-aula-interativa` (guia A1–A9, de outubro) ainda vale pelo tom e pela sequência pedagógica. O motor dele é **antigo** (página única com rolagem), e o Luciano rejeitou a rolagem: "pegada slide pra não precisar rolar para baixo".
- Os caminhos `referencia/…` são relativos a `C:\Users\LENOVO\.claude\skills\aula-interativa-site\`.
- Leia `referencia/mapa-do-motor.md` para saber o que é motor (manter) e o que é conteúdo do curso (trocar).

## Como o site é montado
- **Um arquivo `index.html`.** CSS no `<style>`, HTML fixo (barra, nav, caixas de QR, conceito, zoom, parcial, música, login, trava), seções `.atv` das atividades de celular e um `<script>` com tudo.
- **Configuração:** `AULA={chave:'aula-<curso>', api:'<URL /exec do Apps Script>'}`. A `chave` prefixa o `localStorage`, então use uma chave nova por curso, senão os dados se misturam.
- **`DECK`:** array de objetos `{b:'E1·3', t:'<modelo>', k:'rótulo pequeno', h:'título', ...}`. O renderizador `MODELO[t](s)` gera cada `<section class="slide">` com `.stage > .fit`. O `b` agrupa os slides na barra de navegação.
- **Modelos disponíveis** (detalhes e exemplos em `referencia/modelos-de-slide.md`):
  - `capa`, `bloco`, `agenda`, `frase`, `fim`;
  - `cards` (cols 2–4), `duas` (conceito formal + exemplos), `lista`, `tab`, `barras`;
  - `atv` (cartão da atividade com QR e cronômetro), `din` (dinâmica com cronômetro e passos), `pausa`;
  - `html` (livre, para simulações e vídeos), `flash` (flashcards), `doc` (documento simulado com leitura guiada), `dv` (visual de decisão), `desafio` (desafio de decisão por QR).
- **Extras opcionais em qualquer slide:** `conc:['chave',…]` mostra os botões "Aprofundar" com a definição de `GLOS` (Esc fecha e volta ao mesmo ponto) e `nota:'…'` mostra a tarjeta amarela de fechamento.
- **Palco:** 1280x720, escalado por `escala()`. `caber(sl)` reduz a letra de 24px até 14px até caber; abaixo de 760px de largura (celular), vira rolagem.
- **Navegação:** `#next`/`#prev`, setas, PageDown, espaço, swipe. `avancar()` revela primeiro o próximo `.rev` e só depois troca de slide; `voltar()` mostra tudo revelado. O contador mostra "N / total".

## Revelação progressiva (o coração da aula)
O professor puxa a atenção "um ponto de cada vez". Regras:
- Tudo que deve aparecer no clique leva `class="rev"`. A tarjeta de fechamento (`nota`) vem por último.
- Nos slides `t:'html'`, o build põe `.rev` automático em todo `.grid>.c` e `.tl>.c` que não tem input, botão ou `[id]`. Se esses cards devem aparecer **juntos**, use `data-g="q"` (um "Próximo" revela o grupo). Sem isso, os cards ficam invisíveis até vários cliques, e esse erro já aconteceu.
- `data-g="x"` revela juntas as peças de um mesmo passo, por exemplo o destaque no documento + a explicação. `data-z="cx,cy,escala"` dá zoom no documento; use origem perto de 85% em colunas de valores, porque 50% cortava.
- `.palpite` é um resultado que só aparece quando o professor avança ou quando alguém mexe no controle. Use em toda simulação em que a turma deve **prever antes**.
- `.tampa` cobre um valor a calcular.
- **Conceito antes do exemplo:** definição formal primeiro, exemplos locais depois (pedido dele).
- **Auditoria obrigatória:** nenhum slide pode entregar a resposta de uma atividade antes da hora. Na revisão de 08/12 foram achadas 17–19 telas assim; o pior caso mostrava o "R$ 1.620" antes da atividade que pedia essa conta. Registre a auditoria num .md do projeto (exemplo: `aula-interativa-planejar/exemplos/revisao-revelacao-progressiva.md`).

## Atividades no celular (QR)
- Cada atividade é uma `<section class="atv" id="e1b2">` e abre **só** por `?a=e1b2`. Com `&demo=1`, não grava e não pede nome.
- No DECK, o slide `t:'atv'` (id `c-<atv>`) mostra o QR quando a atividade está liberada.
- Um link com `?a=` abre **sempre como aluno**, mesmo no aparelho em que o professor está logado.
- Grava pelo `enviar(dados)`, que faz POST para `AULA.api` com 3 tentativas. Campos: nome, código do aparelho, `etapa` (coluna numérica), `valor`, `atv`, `respostas` (para o parcial anônimo) e textos.
- **Toda atividade nova precisa ser registrada também no backend** (lista `ATIVIDADES` e `ETAPAS`/`TEXTOS`) e publicada no mesmo deployment. Sem isso, o professor não consegue liberá-la. Veja a skill `aula-interativa-backend`.
- **Celular primeiro:** todos os alunos usam celular. Botões e opções com área de toque de pelo menos 44px, opções empilhadas, tabelas viram cartões abaixo de 760px, nada truncado. Teste cada atividade em 375px.
- **Quizzes:**
  - distratores plausíveis que obrigam a fazer a conta;
  - dica específica `w` quando o aluno erra;
  - placar "X de N de primeira";
  - questão parecida (QB) que não conta nota.
  
  Ele achou as primeiras versões "fáceis demais"; elas precisam desafiar.
- **Feedback que ensina sem enganar:** mostre a conta que dá para refazer, nunca uma mensagem que contradiz a tabela. Quatro bugs de lógica corrigidos:
  - fatura: tabela × aviso "dobra", resolvido com o teto da Lei 14.690/2023;
  - orçamento: mandava "corte desejos" a quem tinha zero desejos;
  - apostas: "Sorte! Jogue de novo";
  - metas: não conferia se as três cabem no que dá para guardar.

  Para cada atividade, pergunte: "o aluno pode fazer tudo certo e sair com uma ideia errada?"
- **Reflexão** (e1r/e2r/e3r, aba Avaliações): vem **antes** dos flashcards. Prefira 3 perguntas; 6 renderam pouco.
- **Desafio de decisão** (`DES` + modelo `desafio` + seção `data-des`): escolha + motivo → pausa para 2 justificativas → nova condição → manter ou mudar + "Eu mudaria de ideia se…".

## Modo professor
- Entra com `?prof` ou "Sou o professor" + a senha da aba **Controle** (B1). B2 guarda as liberadas; B3 = SIM libera o site completo.
- No painel do professor: liberar/bloquear a atividade, QR grande no telão, imprimir todos os QR e "Ver parcial" (respostas anônimas ao vivo, a partir de 3 respostas, a cada 5 s; texto livre nunca vai ao telão).
- O aluno sem liberação vê a trava. O professor vê os slides até a próxima atividade bloqueada.
- **Versão liberada aos alunos (B3/`completo` = SIM, depois da aula) — regra do Luciano para TODAS as aulas (dez/2026):**
  - cada slide abre completo: nada aparece por clique e não há transição (o Próximo sempre troca de slide);
  - saem os slides de atividade com QR code (`t:'atv'`), o slide "Como entrar nas atividades" e as dinâmicas em dupla/trio (`t:'din'`);
  - os **flashcards** (`t:'flash'`) **ficam**, virando a carta no clique;
  - o modo professor não muda (efeitos por clique, QR, dinâmicas), e `?prof` continua pedindo a senha mesmo com o site liberado.
  - Implementação de referência: GES2 Aula 01 (`LucianoCabralSF/aula-gestao-financeira`, PRs #20 e #21): `body.modo-aluno` sem `transition`, `ir()` marca tudo `.vis` quando `modo==='aluno'`, e `montarDeck` filtra `data-atv`/`data-soprof`.

## Recursos do telão
- **Simulações** (slides `html` com inputs e `id` próprios). Inicialize no bloco "SIMULAÇÕES DOS SLIDES" do script, depois de `montarFatura(...)`. Helpers: `brl()`, `brl0()`, `num()` (aceita vírgula), `pctBR()`, `barras(el, linhas, max)`, `$()`. Use `brl` (centavos) quando a média ou a conta importa; `brl0` arredonda.
- **Flashcards** (`t:'flash'`, `c:[[pergunta,resposta],…]`): Próximo vira a carta e mostra a resposta na faixa amarela. Use cerca de 15 por noite no fechamento, mais 1–3 depois de cada trecho de vídeo.
- **Vídeos do YouTube com início e fim:** veja a skill `aula-interativa-videos`.
- **Caixa de música** (cronômetro + música do YouTube que ele cola; recentes em localStorage; minimizar sem parar; embed por `www.youtube.com` para valer o Premium dele, não `nocookie`). Não ponha um vídeo padrão fixo: a live padrão saiu do ar uma vez.
- **Exemplo resolvido em "quadro branco"** (GES2, Aula 3, dez/2026; ele pediu "como se eu estivesse resolvendo no quadro"): `<div class="quadro"><ol class="conta">` com um `li.rev` por linha (`f` fórmula em palavras, `n` conta com números, `arm` conta armada com `b.op`+`b.v` e traço no total, `res` resultado circulado, `ler` o que quer dizer, `span.cn` nota da caneta em vermelho). Números na fonte manuscrita `--mao` (Patrick Hand + fallback). O efeito de escrita (clip-path, 0,8 s) só roda no clique: o `avancar()` põe a classe `esc` no `li` revelado; estudo, celular e Voltar mostram tudo pronto. Ordem fixa: fórmula → números → um passo por linha → resultado com unidade → leitura. Exemplo longo vira 2 ou 3 slides. Confira as contas escritas com um script (modelo: `testes/contas-aula03.mjs` do GES2).
- **Tema claro/escuro** e **tela cheia** no primeiro clique, botão e tecla F. O handler automático ignora F, Esc e inputs, senão dispara duas vezes.
- **Documentos simulados** (SVG 1080x660 em `assets/documentos-aula/`, por exemplo `referencia/fatura.svg`) com leitura guiada e a tabela em texto para acessibilidade. Use dados fictícios e marque "Documento fictício".
- **Personas** que atravessam o curso, tiradas da realidade dos alunos (no curso de finanças: Davi, 14, sem mesada; Lara, 15, R$ 100; Lia, 17, faculdade fora com R$ 1.200). Pergunte a ele quem são os alunos antes de inventar.

## Identidade visual
Use a do **Instituto Lótus**, que não é a DEL: azul #4A609D, dourado #D4C236, carvão #333; Oswald nos títulos, Montserrat no texto. Os arquivos `logo-lotus.png` e `simbolo-lotus.png` ficam em `C:\Users\LENOVO\Desktop\aula-educacao-financeira\`; copie-os para a pasta do curso novo. Veja a memória `identidade-instituto-lotus`.

## Texto
- pt-BR simples, falando com o aluno ("você"), e exemplos da cidade (Nova Olinda do Norte/AM, preços do comércio local, que ele precisa conferir).
- Números com vírgula decimal e R$ com espaço.
- Nada de gíria forçada. Dinâmicas no tamanho real da turma, com grupos que fecham com o número de alunos. Com 6 alunos, "grupos de 4" foi erro.

## Como editar sem quebrar (index de 270+ KB)
- **Faça as mudanças grandes por um script Python em arquivo** (`py patch_x.py`), não por heredoc. Heredoc com aspas aninhadas deu "unexpected EOF" várias vezes.
  - Use um helper `rep(a,b)` com `assert s.count(a)==1`.
  - Antes, salve um backup `index-antes-<mudança>.html` no scratchpad.
- Depois de patch por script, **releia antes de usar Edit**, senão dá "file modified since read".
- Checagem de sintaxe depois de cada mudança:
  ```
  awk '/<script>/{f=1;next}/<\/script>/{f=0}f' index.html > "$TEMP/x.js" && node --check "$TEMP/x.js"
  ```
- Para listar slides com número (para o roteiro e para conferir onde inseriu), rode no navegador o script da skill `aula-interativa-roteiro`, ou use uma regex sobre `^\{b:'…',t:'…'` no DECK.
- Pegadinhas de CSS já resolvidas:
  - `ol.passos` com `<b>` quebrava o grid: contador em `::before` absoluto;
  - `.check` em flex quebrava texto com `<b>`: envolver em `<span>`;
  - feedback com classe `hint` fica pequeno demais no telão;
  - números longos com `white-space:nowrap`;
  - caixa de vídeo dentro de flex precisa de `width`.
- Slide `html` com cronômetro: `timerLinha(15)` dentro do `DECK` quebra a página inteira ("timerLinha is not defined", tudo fica em "Carregando…"), porque o `DECK` é montado antes de o motor definir as funções. Escreva o HTML do `.timer` direto na string (copie de um slide que já tem cronômetro).
- **Teste e publicação:** siga a skill `aula-interativa-testar-publicar`. Todo slide precisa caber em 24px a 1366x768 com tudo revelado, e o console precisa ficar limpo (só o 404 do favicon é aceitável).
