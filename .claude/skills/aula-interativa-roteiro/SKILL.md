---
name: aula-interativa-roteiro
description: Como criar e manter o roteiro do professor (um Claude Doc com cada passo da aula ligado ao número do slide do site interativo) e renumerá-lo sem erro quando slides entram ou saem. Use sempre que for montar o roteiro de uma aula/curso em site de slides do Luciano, quando ele pedir "o roteiro", "o passo a passo da aula", "o que eu falo em cada slide", e SEMPRE depois de publicar uma mudança que altera a ordem ou a quantidade de slides do DECK.
---

# Roteiro do professor (Claude Doc) e renumeração

O roteiro é o que o Luciano abre durante a aula. Ele precisa bater **exatamente** com o site. Se um slide entra e o roteiro não é renumerado, ele se perde no meio da aula. Exemplo real: o roteiro do curso Educação Financeira, https://claude.ai/artifact/Hde4NfNkMA65CVGoWcKfz6. É um **Claude Doc**, editado com os docs tools (`read` e `update` no projeto do doc). O link aparece como `claude.ai/artifact/…`, mas não é uma página HTML de artifact: não use as ferramentas de publicar artifact nele.

## Formato que funcionou
- Título do curso, uma seção por noite/encontro e, dentro dela, uma subseção por bloco (com horário).
- Cada passo é um item de **lista numerada** que começa em negrito com o número do slide:
  `**Slide 27 · Tio Patinhas, trecho 2 (1 min 31 s): a torta do orçamento.** Pause a música e clique em **Assistir o trecho**…`
  - Dois slides juntos: `**Slides 83 e 84 · …**`.
- O texto diz o que **clicar** (nomes dos botões em negrito: **Próximo**, **Liberar**, **QR grande**, **Iniciar**, **Ver parcial**, **Revelar o total**), o que **falar** e quanto **tempo** leva. Encontro 1 com falas completas; os outros, mais enxutos.
- Na abertura de cada noite, coloque o número do slide da "Agenda da noite", para ele saber onde começar.
- No fim, uma seção "Nova versão do site" que registra o total de telas e o que entrou em cada versão.
- Pode existir um segundo doc ("roteiro e análise"). Se existir, mantenha os dois coerentes.

## Criar
1. Use os docs tools (Claude Docs). Leia antes o `guide` com `topic.instructions` e crie o doc já com os títulos.
2. Gere a lista oficial de slides a partir do site, não da memória. No navegador, com o site aberto (o teste local serve), rode:
   ```js
   [...document.querySelectorAll('#deck section.slide')].map((s,i)=>(i+1)+' · '+((s.querySelector('h1,h2,.big-q')||{}).textContent||'').trim()).join('\n')
   ```
   Escreva o roteiro em cima dessa lista.
3. Mande o link ao Luciano e registre o link na memória do projeto.

## Renumerar depois de mudar o site
1. Antes de mexer no DECK, faça a tabela "número antigo → número novo" a partir das duas listas de slides (antes e depois). As inserções empurram tudo o que vem depois.
2. Faça as trocas `Slide N ·` → `Slide M ·` com `update` (engine `prose`), operação `replace` com `target {kind:'find', text:'Slide N ·'}` e `with {as:'text', from:{kind:'inline', content:'Slide M ·'}}`.
   - **Em ordem decrescente** (do maior para o menor). Assim um número trocado nunca é trocado de novo.
   - **No máximo 64 operações por chamada.** Divida em duas ou três chamadas, sempre continuando a ordem decrescente.
   - Itens "Slides X e Y ·" não casam com "Slide X ·". Trate-os com um find próprio.
   - Troque também as referências soltas no texto: "(slide 70)", "no slide 20 mostre", "passou de 116 para 134 telas".
3. **Entradas novas:**
   - Use `insert` com `target {kind:'blocks', ids:['<id do listItem vizinho>']}`, `side:'after'` e `source {as:'markdown', from:{kind:'inline', content:'1. **Slide 7 · …** texto\n1. **Slide 8 · …**'}}`.
   - Os ids dos listItems saem da leitura do doc (próximo item).
4. **Substituir um item inteiro:**
   - Use `replace` com `target {kind:'blocks', ids:[id]}`. Precisa de `ifHash` (o `h` do bloco na última leitura) e `ifRev` (o `rev` dessa leitura), lado a lado com `op`.
   - Precisa também de `with.as:'markdown'`. Sem essas três coisas, a chamada é recusada e nada muda.
5. **Ler o doc:**
   - O doc é grande: o `read` passa do limite e o resultado é salvo num arquivo. Não leia esse arquivo com Read; leia com `py` e regex (`<listItem id='…' h='…'>`, `<paragraph …>`).
   - Os ids aparecem abreviados (`.32451`), com o prefixo da sessão de edição (ex.: `mk0yg37nvha.`).
6. **Conferir sempre.** Releia o doc, extraia os números com `py` e confira:
   - os números estão em ordem crescente;
   - não há repetidos;
   - o último é igual ao total de slides do site;
   - os slides novos aparecem no lugar certo.
   
   Só então diga ao Luciano que o roteiro está atualizado. Se faltar algum número, procure o item e corrija.
7. As edições gravam direto no doc (sem "suggest"). É o que ele quer.

## Pegadinhas do `find`
- O `find` casa com o texto **como ele é lido**: sem os marcadores de markdown (`**`) e com o separador "·", nunca "—".
- Busca por expressão usa a chave `pattern`; não existe chave `regex`. `^#+` devolveu 0. Uma palavra simples funciona.
- Trocar um trecho que fica dentro de negrito pode tirar o negrito (aconteceu com "(15 min)"). Use um find com escopo no parágrafo (`parentId`) e escreva o conteúdo novo em markdown com `**…**`.
- O arquivo salvo por um `read` grande tem 2 linhas de JSON. `json.load` falha; leia só a 1ª linha, ou use regex direto no texto.

## Script de conferência (adapte o caminho do arquivo salvo)
```python
import re,sys
sys.stdout.reconfigure(encoding='utf-8')
t=open(r'<arquivo salvo pelo read>',encoding='utf-8').read()
ns=[]
for pid,body in re.findall(r"<paragraph id='([^']+)'[^>]*>(.*?)</paragraph>",t):
    x=re.sub(r'<[^>]+>','',body); m=re.match(r'Slides? (\d+)',x)
    if m: ns.append(int(m.group(1)))
print(len(ns), 'em ordem' if ns==sorted(ns) else 'FORA DE ORDEM', 'sem repetidos' if len(set(ns))==len(ns) else 'REPETIDOS', 'último', ns[-1])
```
