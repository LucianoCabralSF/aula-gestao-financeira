---
name: aula-interativa-videos
description: Como colocar trechos de vídeo do YouTube (desenho, filme, reportagem) dentro de uma aula em site HTML interativo do Luciano, cada trecho começando e parando no segundo certo, com flashcards logo depois. Use sempre que ele pedir para "usar trechos de um vídeo/episódio/desenho na aula", "cortar partes de um vídeo", "colocar um vídeo do YouTube no slide", "flashcards sobre o que o personagem falou", ou mandar um link do YouTube para entrar no material, mesmo que não diga "embed".
---

# Trechos de vídeo na aula (YouTube com início e fim)

Funcionou no curso Educação Financeira (09/12/2026): 8 trechos do desenho "Tio Patinhas e o Dinheiro" (1967), espalhados pelos 3 encontros, cada um seguido de flashcards. O código está na referência `~/.claude/skills/aula-interativa-site/referencia/index-educacao-financeira.html`. Para achá-lo, procure `class="yt"`, `YT_BOTAO` e `ytParar`.

## Regra de ouro: não baixar nem cortar o vídeo

Use o player oficial do YouTube (embed) com `start` e `end` em segundos. Assim:
- não há cópia de arquivo (o player é o do próprio YouTube);
- o site continua leve;
- o vídeo começa e para sozinho.

Cite no slide de onde veio o vídeo (obra e ano). O canal fica no roteiro.

## Passo a passo

1. **Achar uma versão que permite embed.** O mesmo episódio costuma estar em vários canais, e muitos bloqueiam "reprodução em outros sites". Para testar cada candidato, abra `https://www.youtube.com/embed/<ID>` no navegador embutido (mcp__Claude_Browser__*).
   - Se aparecer "Vídeo indisponível" ou "reprodução desativada", troque de canal.
   - No caso real, `89mzmf-4hsU` (um trecho curto) e `6kDoQjPpayo` (episódio completo, dublado) permitiam embed; `hnJvcZOo--w` não permitia.
   - Para desenho antigo em canal que o publica, o episódio completo e dublado em pt-BR funciona bem: um único vídeo serve para todos os trechos.
   - **Filme comercial:** um "filme completo" no YouTube quase sempre é cópia pirata. Não use. Prefira clipes e trailers oficiais (do estúdio ou da distribuidora). Se não houver, use a opção (a) do fim desta skill: o professor passa a cena no telão pelo streaming dele, com os tempos anotados no roteiro.
2. **Ler a transcrição com tempo.** Abra a página `watch?v=<ID>` no navegador embutido. Em "...mais", clique em **Mostrar transcrição** e leia os segmentos pelo DOM (elementos `transcript-segment-view-model`, cada um com o tempo e o texto).
   - A API `timedtext` voltou vazia, então não perca tempo com ela.
   - Se o Claude in Chrome não estiver conectado, use o navegador embutido sem travar.
   - Salve a transcrição num arquivo do scratchpad para não ter de reler a página.
   - **Vídeo sem transcrição** (comum em filmes): você não consegue assistir. Peça a ele os minutos das cenas que quer (início e fim) e só confirme que o embed abre nesses pontos.
3. **Escolher os trechos.** Use de 15 s a 1 min 30 s cada, e ligue cada trecho a um conceito de um bloco específico (poupar, orçamento, inflação, cartão, investir, impostos…).
   - Corte em começo e fim de frase: confira os segundos na transcrição e deixe 1–2 s de folga.
   - Coloque o trecho logo depois do slide que apresenta o conceito, ou logo antes de uma atividade que o usa.
   - Mostre ao Luciano a lista (trecho, segundos, onde entra, por quê) **antes** de mexer no site.
4. **Montar o slide do trecho** (`t:'html'` no DECK):
   - no `k`, "Nome · trecho N de T · duração";
   - no `h`, uma pergunta curta;
   - um `<p class="lead">` dizendo o que a turma deve prestar atenção (uma pergunta para responder depois);
   - o player:
   ```html
   <div class="yt" data-v="6kDoQjPpayo" data-ini="75" data-fim="128"><button class="btn" type="button" data-yt>▶ Assistir o trecho</button></div>
   ```
5. **Flashcards logo depois** (`t:'flash'`, 1–3 cartas): perguntas sobre o que o personagem disse e a resposta ligada ao conceito da aula. Exemplo:
   ```js
   {b:'E1·1',t:'flash',k:'Flashcards · Tio Patinhas',h:'O que o Tio Patinhas falou?',c:[['Para o Tio Patinhas, qual é o <b>primeiro passo</b> para ficar rico?','Poupar. Mas só poupar não basta: é preciso aprender sobre o dinheiro.']]}
   ```
6. **Código genérico** (já está na referência; copie se o site novo não tiver):
   - CSS: `.yt{width:58%;margin:.6em auto 0;aspect-ratio:16/9;display:flex;align-items:center;justify-content:center;background:var(--navy);border-radius:10px}.yt iframe{width:100%;height:100%;border:0;border-radius:10px}`
     - A caixa precisa de **largura explícita**. Dentro de um flex, sem `width` ela some (largura 0). Esse erro já aconteceu.
   - O clique em `[data-yt]` troca o botão por `<iframe src="https://www.youtube.com/embed/ID?start=S&end=E&autoplay=1&rel=0" allow="autoplay; encrypted-media" allowfullscreen>`.
   - `ytParar()` volta o botão em todo `.yt` que não está no slide ativo. Ela roda 120 ms depois de qualquer `click` ou `keydown`.
     - Sem isso, o som continua depois que o professor avança. Esse erro também já aconteceu.
   - Não carregue o iframe antes do clique: deixaria o site pesado e tocaria sozinho.
7. **Música de fundo:** o site tem uma caixa de música (também YouTube). No roteiro, diga para o professor **pausar a música** antes de clicar em "Assistir o trecho".
8. **Testar** (ver skill `aula-interativa-testar-publicar`):
   - Clique no botão e confira que o `src` do iframe tem os `start`/`end` certos.
   - Avance e confira que o iframe sumiu.
   - Volte e confira que o botão reapareceu.
   - Confira os flashcards com Próximo.
   - Veja se há erro no console.
9. **Depois de publicar:** atualize o roteiro com uma entrada por trecho e uma por flashcard, e renumere os slides (skill `aula-interativa-roteiro`). Registre na memória do projeto o ID do vídeo, os segundos e os slides.

## Se o vídeo que ele mandou não permitir embed
Procure o mesmo conteúdo em outro canal (passo 1). Se não houver nenhum, diga a ele e proponha: (a) o professor abre o vídeo no YouTube no telão, com os tempos anotados no roteiro, ou (b) outro vídeo com a mesma ideia. Nunca baixe o arquivo.
