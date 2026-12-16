# Mapa do motor: o que manter e o que trocar num curso novo

Arquivo: `index-educacao-financeira.html` (cerca de 2.240 linhas). Localize as partes pelos comentários `// =====` e pelos ids, não por número de linha.

## Manter (é o motor)
- **`<style>`** inteiro: palco, `.rev`/`.vis`, `.palpite`, `.tampa`, cards, timer, flash, doc, dv, painéis, tema escuro, regras de celular (≤760px). Troque só cores e fontes se a marca não for a do Instituto Lótus.
- **HTML fixo:** barra de topo, `#nav`, `#deck`, botões `#prev`/`#next`, `#pos`, caixas `#qrBox`, `#qrPrint`, `#concBox`, `#zoomBox`, `#parcialBox`, caixa de música (`#musBox`, `#musPainel`, `#musTocador`), login do aluno (nome + idade), trava (`#lock`), porta do professor (`#gate`, `#profForm`), painel do professor (`#pMenu`, liberar, completo).
- **No `<script>`:**
  - helpers: `esc`, `ler`/`gravar` (localStorage com `AULA.chave`), `brl`, `brl0`, `num`, `perto`, `mmss`, `enviar` (3 tentativas), `post`;
  - `MODELO` (os renderizadores; edite só o texto de `capa` e `fim`);
  - build do DECK com `.rev` automático nos slides `html`;
  - `escala`, `caber`, `ir`, `avancar`, `voltar`, `revelarGrupo`, teclado/swipe, `mostrarPalpite`, caixas de conceito e zoom;
  - flashcards: `FC`, `fcMostrar`, `fcPasso`;
  - cronômetros e música: `ytIds`, `srcPlayer`, `tocar`, `parar`, `minimizar`, recentes;
  - `barras`, `flips`, `sequencia`, `quiz` (com `w` e QB), `dicas`, `desafioCel` (desafio de decisão no celular), reflexão (`data-ref`);
  - vídeo em trechos: `YT_BOTAO`, o clique em `[data-yt]`, `ytParar`;
  - **MODOS:** trava, professor, atividade pelo QR (`?a=`, `&demo=1`), `painelQr`, `salvarCfg`, parcial (`abrirParcial`, `atualizarParcial`, `desenharCard`), QR (`desenharQr` usa a biblioteca qrcodejs do cdnjs, com SRI), tema, tela cheia, `iniciar()`.

## Trocar (é o conteúdo do curso)
- `AULA={chave:'aula-<novo>', api:'<nova URL /exec>'}`.
- O array `DECK` inteiro.
- `GLOS` (conceitos clicáveis) e `DES` (desafios de decisão).
- As seções `<section class="atv" id="…">` e o JS de cada uma (blocos "ATIVIDADE E1·1", "ATIVIDADE E1·3 ORÇAMENTO" etc.), mais os bancos de quiz (`Q`, `QB`).
- As funções `z…` do bloco "SIMULAÇÕES DOS SLIDES" e a inicialização delas.
- O texto de `MODELO.capa` (curso, turma, datas) e de `MODELO.fim`.
- A entrega final (no curso de finanças: `e3b12`, `montarPlano`, `faltas`), se houver.
- `assets/` (documentos SVG, PDFs de atividade) e o `<title>`.

## Ao reaproveitar
1. Copie o arquivo para a pasta nova do curso, junto com `logo-lotus.png` e `simbolo-lotus.png` do repo de referência.
2. Troque primeiro `AULA.chave` e `AULA.api`. A API só existe depois do backend: até lá, teste com o mock local.
3. Esvazie o conteúdo do curso antigo aos poucos. Rode `node --check` a cada bloco removido.
4. Procure resquícios do curso antigo: `grep -n "Tio Patinhas\|Davi\|Lara\|Lia\|CF27\|Nova Olinda" index.html`. O que for do curso antigo, troque.
