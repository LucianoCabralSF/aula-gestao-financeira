---
name: aula-interativa-impressao
description: Como produzir os materiais de impressão de uma aula/curso em site interativo do Luciano. São folhas de atividade, fichas, cartões para recortar, gabarito, lista de presença e placar, um PDF único por dia já com as cópias da turma, e também as folhas "para casa". Inclui como gerar o PDF, conferir em imagem e subir no Google Drive mantendo o mesmo link. Use sempre que ele pedir "material de impressão", "o que imprimir", "folha da atividade", "PDF para imprimir", "kit", "gabarito", ou quando uma aula nova tiver dinâmica em papel. Também quando ele pedir o link do material de um dia.
---

# Materiais de impressão

No curso Educação Financeira, o kit tinha:
- 15 PDFs avulsos;
- um KIT COMPLETO;
- **um PDF por dia** ("DIA 1 · 07-12 · Imprimir tudo (turma de 6)"), com capa, lista de páginas e as cópias já dentro;
- folhas "Para casa" e "Em dupla".

Tudo ficou numa pasta do Drive, ao lado da planilha da turma.

## O que ele prefere (decisões dele)
- **Um PDF único por dia**, já com as cópias certas para o tamanho da turma, para mandar imprimir de uma vez.
  - A capa diz quantas páginas tem, como imprimir (A4, só frente, tamanho real, 1 vez) e o que separar e recortar antes da aula.
  - A lista de presença pode sair em folha deitada.
- Quando surge uma folha nova depois do kit pronto, ela vai em **dois lugares**: um PDF avulso ("DIA 2 · Em dupla · …" ou "DIA 1 · Para casa · …") e anexada ao "Imprimir tudo" daquele dia. A capa marca o que é "Novo".
- As cópias seguem a formação real da turma. Com 6 alunos, as dinâmicas foram em **trios ou duplas**. Em outra turma, faça a conta de novo. O número de cópias de cada folha está na capa.
- O gabarito do professor (contas, quizzes, golpes, casos) é uma folha separada e só para ele.
- Use a identidade visual do Instituto Lótus (não a da DEL): azul #4A609D, dourado #D4C236, Oswald nos títulos e Montserrat no texto, logo no topo. Veja a memória `identidade-instituto-lotus`.
- Para mandar o link de um dia, liste a pasta do Drive e entregue o arquivo "DIA N · … · Imprimir tudo". Avise se ele não inclui algo novo, por exemplo uma folha criada depois.

Os caminhos `scripts/…` e `exemplos/…` são relativos a `C:\Users\LENOVO\.claude\skills\aula-interativa-impressao\`.

## Como gerar (HTML → PDF)
1. Escreva cada folha em HTML com CSS de impressão: `@page{size:A4;margin:12mm}`, `.pg{page-break-after:always}` e `print-color-adjust:exact`.
   - Modelos prontos estão em `exemplos/`:
     - `gerar-kit-completo.py`: kit inteiro, com o CSS-base e os helpers `topo`, `campos`, `linhas`, `placar`, `cartao`;
     - `folha-atividade-casa.html`: folha "para casa" de 2 páginas;
     - `gerar-folha-de-aula.py`: folha nova reaproveitando o `<head>` de outra.
   - Copie para a pasta de trabalho e adapte. Não rode direto da pasta da skill.
2. Converta com o Edge ou o Chrome em modo headless:
   ```
   "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless --disable-gpu --no-pdf-header-footer --virtual-time-budget=4000 --print-to-pdf=C:/caminho/saida.pdf file:///C:/caminho/folha.html
   ```
   - Use **barras normais (/)** nos caminhos.
   - Use `--virtual-time-budget` para dar tempo das fontes do Google carregarem.
   - O logo entra como `file:///C:/…/logo-lotus.png`.
3. **Conferir em imagem antes de entregar.** Rode `py scripts/previa.py arquivo.pdf`: ele imprime o número de páginas e gera um PNG por página. Abra os PNGs com Read e confira:
   - se nada cortou;
   - se a folha não "vazou" para uma página extra;
   - se os acentos saíram;
   - se as linhas para escrever têm espaço.
4. **PDF por dia:** veja `exemplos/montar-pdf-por-dia.py`. Ele usa PyMuPDF (`fitz`) para juntar a capa e cada folha repetida pelo número de cópias, e confere se o total de páginas é igual ao previsto. Ajuste a tabela `DIAS` (arquivo, páginas, cópias, nome, quando, para quem).
5. **Problemas que já aconteceram:**
   - folha com linhas demais transborda para uma 2ª página: reduza alturas e paddings e confira a prévia de novo;
   - texto de coluna que quebra estoura o rodapé: encurte ("Tem custo?") e use `nowrap`;
   - PDF aberto no visualizador dele não pode ser sobrescrito: salve como `-v2.pdf`;
   - patch no gerador deixou uma string aberta: faça backup do gerador antes de cada patch;
   - flex quebra texto com `<b>`: envolva o texto num `<div>` ou `<span>`.
6. Se o Edge falhar, o Chrome também serve: `chrome.exe --headless=new --disable-gpu --allow-file-access-from-files --virtual-time-budget=8000 --no-pdf-header-footer --print-to-pdf="C:/…/x.pdf" file:///…`.
7. Use as ferramentas Python via `py`, porque `python` abre a Microsoft Store. O PyMuPDF já está instalado.

## Subir no Google Drive (mantendo o link)
- Use o cofre OAuth `C:\Users\LENOVO\.claude\google\` (`import { autenticar } from './cliente.mjs'` → `{ drive }`). Escreva o `.mjs` naquela pasta e rode `node` de lá.
- Crie a pasta do curso uma vez ("<TURMA> · Materiais de apoio para impressão") e guarde o ID na memória do projeto.
- **Atualizar um arquivo que já existe:** use `drive.files.update({fileId, media})`. O link continua o mesmo, e isso é importante porque ele já pode ter mandado o link para alguém. Não apague e recrie. Veja os exemplos `atualizar-pdf-mesmo-link.mjs` e `subir-pdfs-por-dia.mjs` (procura pelo nome; se existir atualiza, senão cria).
- Nunca apague arquivo do Drive sem pedido explícito dele.
- Para conferir, liste a pasta (`drive.files.list` com `'<PASTA>' in parents and trashed=false` e `fields: files(id,name,modifiedTime,webViewLink)`) e mande os links.

## Folhas que acompanham o site
- Se a folha também é aberta pelo site (botão "Abrir a folha (PDF)"), salve uma cópia em `assets/atividades-aula/` ou `assets/atividades-casa/` dentro do repositório.
- Mudou a folha? Atualize as duas cópias: o arquivo do repo (precisa publicar) e o arquivo do Drive (`files.update`).
- Folha "para casa" tem a sua tela no site, antes do "Leve para casa", e uma **retomada** de 15 minutos no encontro seguinte, com um passo a mais.

## Privacidade
A lista de alunos da turma só aparece na lista de presença impressa. Não a coloque no site, no repositório público nem nos exemplos da skill.
